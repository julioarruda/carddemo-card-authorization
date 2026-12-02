# Card Authorization (IMS/DB2/MQ)

Card Authorization (IMS/DB2/MQ) is built with Wynxx ADLC. Each feature's specification, plan and approvals live in `specs/`, beside the code
they describe; `.adlc/project.toml` holds the project's settings for the platform.

## Components

- `api/`: api, from the archetype Java Spring Boot v1 (API de autorização de cartões: recebe pedidos de autorização, mantém as pendentes e expurga as vencidas (back end)).
- `web/`: web, from the archetype Angular Enterprise App v1 (Telas de consulta das autorizações pendentes e dos detalhes de cada uma (front end)).
