# Spec: Request a new credit card through the web

- **Feature:** 001-solicitacao-de-novo-cartao-de-credito-pela-web
- **Source:** Business request in `specs/001-solicitacao-de-novo-cartao-de-credito-pela-web/request.md` ("eu preciso criar uma nova feature no card authorization, para habilitar usuarios a atravez de uma tela na web, realizar a solicitação de um novo cartão de crédito")
- **Date:** 2026-12-08
- **Format:** spec-3

## Problem
Today there is no way in the card authorization system to ask for a new credit card. The web application only lets
users look after customers. The business wants users to make a request for a new credit card from a web
screen, so that the request is recorded and can be followed up.

## Users and goals
- **User of the web application** (who exactly is Q-1): wants to request a new credit card for an existing customer
  and know right away whether the request was recorded or why it was refused.

## User stories
- **US-1** (Priority P1) As a user of the web application, I want to request a new credit card for an existing customer
  on a web screen so that the request is recorded for follow-up.
- **US-2** (Priority P2) As a user of the web application, I want to be told clearly when a new credit card request
  cannot be made so that I know no request was recorded and why.

## Acceptance criteria
Criteria that depend on an open question say so in parentheses; they are written with the question's recommendation.
- **AC-1** (US-1) Given an existing customer whose status is Active, when the user requests a new credit card for that
  customer and confirms it, then one card request is recorded for that customer with the date and time it was made, and
  the screen confirms that the request was made and shows its request number.
- **AC-2** (US-2) Given the new credit card request screen, when the user confirms without choosing a customer, or the
  customer identifier sent is malformed, then the request is refused as invalid input with a message asking the user to
  choose a customer, and no card request is recorded.
- **AC-3** (US-2) Given a customer identifier that does not match any existing customer, when a new credit card is
  requested for it, then the request is refused with a message that the customer was not found, and no card request is
  recorded.
- **AC-4** (US-2) Given an existing customer whose status is Inactive or Suspended, when the user requests a new credit
  card for that customer, then the request is refused with a message that the customer cannot request a new credit card
  in their current status, and no card request is recorded. (depends on Q-3)
- **AC-5** (US-2) Given the card request cannot be recorded because of a failure in the system, when the user confirms
  the request, then the screen tells the user that the request was not made and that they can try again, and no card
  request is recorded.

## Business rules
- **BR-1** A card request is always for exactly one existing customer. (AC-1, AC-2, AC-3)
- **BR-2** A new credit card may be requested only for a customer whose status is Active (depends on Q-3). (AC-1, AC-4)
- **BR-3** Every recorded card request gets a request number, unique among card requests and given by the system, and
  the date and time it was made. (AC-1)
- **BR-4** A request that is refused or fails records nothing. (AC-2, AC-3, AC-4, AC-5)

## Non-functional requirements
- **NFR-1** [data] A card request keeps only the customer it is for, its request number and the date and time it was
  made; it does not copy the customer's personal data (name, e-mail, phone). (AC-1)
- **NFR-2** [integration] Not applicable: the request is recorded inside the card authorization system and is not sent
  to any other system (sending it to a card issuer is Q-9).
- **NFR-3** [security] The customer identifier received from the screen is checked; a missing or malformed one is
  answered as a client error, never as a server error. The customer's personal data (name, e-mail, phone) does not
  appear in logs; only the customer's identifier and the request number may. Access to the screen follows Q-2. (AC-2,
  AC-3, AC-4)
- **NFR-4** [performance] Not applicable: one request per user action; the request sets no time or volume target.

## Use cases
- **UC-1** Request a new credit card for a customer (US-1, US-2)
  - Actors: user of the web application (Q-1)
  - Preconditions: the user is on the web application; the customer is in the customer records (ENT-2).
  - Main flow:
    1. The user chooses an existing customer and asks for a new credit card for them, then confirms.
    2. The system checks that the customer exists and that their status is Active (ENT-2).
    3. The system records the card request (ENT-1) for that customer with its request number and the date and time.
    4. The system confirms to the user that the request was made and shows the request number.
  - Exception, from step 1: no customer is chosen or the customer identifier is malformed; the request is refused as
    invalid input and the user is asked to choose a customer; nothing is recorded (AC-2).
  - Exception, from step 2: the customer does not exist; the user sees that the customer was not found; nothing is
    recorded (AC-3).
  - Exception, from step 2: the customer's status is Inactive or Suspended; the user sees that the customer cannot
    request a new credit card in their current status; nothing is recorded (AC-4, Q-3).
  - Exception, from step 3: the request cannot be recorded; the user sees that the request was not made and can try
    again; nothing is recorded (AC-5).
  - Postconditions: one card request is recorded for the customer, with its request number and date and time.

## Data
The project has no approved domain model in `context.md`; both entities below are new to the model. The customer
already exists in the web application's customers feature, with the attributes and statuses listed here.
- **ENT-1** Card request (new)
  - Identity: request number, given by the system
  - request number: text, required
  - customer: reference ENT-2, required
  - requested at: date-time, required
- **ENT-2** Customer (exists in the web application)
  - Identity: customer identifier
  - customer identifier: number, required
  - first name: text, required, personal data
  - last name: text, required, personal data
  - status: enumeration, required, allowed: Active | Inactive | Suspended

## Out of scope
- Approving, rejecting, cancelling or editing a card request, and any status lifecycle for it (Q-7).
- Issuing the card: card number, card cross-reference to an account, printing, delivery, activation (Q-9).
- Credit analysis, credit limit or card product choice (Q-4, Q-5), and a delivery address (Q-6).
- Any change to the authorization decision or to the purge of expired pending authorizations.
- Listing, searching or viewing earlier card requests (Q-11).
- Notifications to the customer or to staff by e-mail, SMS or any other channel (Q-10).
- A history or audit trail of card requests, reports or exports.
- Customer self-service with its own login, and new roles or permissions (Q-1, Q-2).
- Creating or editing customers from the card request flow (the customers feature already does it).
- Administration or monitoring operations, changing settings while the system runs, several instances sharing state.

## Open questions
- [ ] **Q-1** Who is the user that makes the request: (a) a staff user of the existing web application, acting for an
  existing customer; (b) the customer themselves, self-service (beyond the request: needs a customer login, identity
  check and a separate access model the application does not have). **Recommendation:** (a): the web application today
  is a staff application over customers, and the request says "users" without naming customers. Affects UC-1, AC-1,
  US-1.
- [ ] **Q-2** Who may use the request screen: (a) anyone who can use the existing customer screens, with no new
  restriction; (b) only users with a specific role (beyond the request: needs login and roles the application does not
  have today). **Recommendation:** (a): it keeps the access the application already has. Affects NFR-3.
- [ ] **Q-3** Which customers may have a new credit card requested: (a) only customers whose status is Active; (b) any
  customer, whatever the status; (c) Active customers that also pass further checks such as a credit analysis (beyond
  the request: needs rules and data nobody has given). **Recommendation:** (a): the customer status already marks
  Inactive and Suspended customers, and asking for a card for them is the disallowed case a reader expects; it adds one
  rule and one criterion. With (b), AC-4 and BR-2 are removed. Affects AC-1, AC-4, BR-2, UC-1.
- [ ] **Q-4** Does the user give a requested credit limit: (a) no; (b) yes (beyond the request: a decimal amount with
  its bounds and rules for who sets the final limit). **Recommendation:** (a): the request does not mention a limit, and
  setting it belongs to whoever approves the request. Affects ENT-1, AC-1.
- [ ] **Q-5** Does the user choose a card type, brand or product: (a) no; (b) yes (beyond the request: a list of allowed
  products that nobody has given, and its rules). **Recommendation:** (a): the request asks only for "a new credit
  card". Affects ENT-1, AC-1.
- [ ] **Q-6** Does the request carry a delivery address: (a) no; (b) yes (beyond the request: personal data to store and
  protect, address fields and their validation). **Recommendation:** (a): the request does not mention delivery, and
  delivery belongs to card issuing, which is out of scope. Affects ENT-1, NFR-1.
- [ ] **Q-7** What happens to a request after it is recorded: (a) nothing in this feature; it is only recorded, with no
  status; (b) it is recorded with a status (for example Requested) that a later feature will move; (c) this feature also
  lets someone approve or reject it (beyond the request: a new story, screen, statuses and rules).
  **Recommendation:** (a): the request asks only to make the request; a status no one can change adds nothing now.
  Affects ENT-1, BR-3.
- [ ] **Q-8** May a customer have more than one card request: (a) yes, every confirmed request is recorded; (b) no, a
  new request is refused while the customer already has one (adds one rule and one criterion, and with Q-7 (a) a
  customer could never request again). **Recommendation:** (a): the request sets no limit, and (b) only makes sense
  together with a status that ends a request. Affects BR-1, AC-1.
- [ ] **Q-9** Does the request create the card in the card authorization system, with a card number and its
  cross-reference to an account, so the card can be authorized [CLM-0113]: (a) no, the request references the customer
  only; (b) yes (beyond the request: card number generation, choice or creation of the account, card activation, and
  possibly an exchange with a card issuer). **Recommendation:** (a): the request asks for a request, not for the
  issuing of the card. Affects ENT-1, NFR-2, UC-1.
- [ ] **Q-10** Is anyone notified when a request is made: (a) no, the user sees the confirmation on the screen; (b) the
  customer or staff get an e-mail or another message (beyond the request: a messaging channel, the customer's contact
  data, message texts). **Recommendation:** (a): the request mentions no notification. Affects AC-1.
- [ ] **Q-11** Can the user see the requests already made for a customer: (a) no, only the confirmation of the request
  just made; (b) yes, a list of the customer's requests (beyond the request: a new story, criteria and a bounded list
  ordered by date). **Recommendation:** (a): the request asks only to make the request. Affects US-1, AC-1.
