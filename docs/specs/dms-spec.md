# Especificação - Document Management System

## 1. Objetivo
Entregar um sistema web simples para gestão de documentos por usuário, com upload, listagem e download, usando armazenamento local no backend e interface web para operação ponta a ponta.

## 2. Escopo

### Dentro do escopo
- Upload de documentos via interface web.
- Listagem de documentos com metadados.
- Download de documentos por identificador.
- Associação simples de documento a um usuário (owner informado na requisição).
- Persistência de arquivo no filesystem local com multer e diskStorage.
- Persistência de metadados em memória (fase inicial).

### Fora do escopo
- Armazenamento em nuvem ou serviços externos.
- Versionamento de documentos.
- Autenticação/autorização robusta (JWT, OAuth, RBAC).
- Banco de dados relacional ou NoSQL.
- Edição de documentos já enviados.
- Exclusão de documentos (pode entrar em fase futura).

## 3. Requisitos funcionais

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-01 | O usuário deve poder enviar um documento via multipart/form-data | Alta |
| RF-02 | O sistema deve validar presença de arquivo no upload | Alta |
| RF-03 | O sistema deve associar o documento a um owner informado | Alta |
| RF-04 | O sistema deve gerar um identificador único para cada documento | Alta |
| RF-05 | O sistema deve listar os documentos enviados com seus metadados | Alta |
| RF-06 | O sistema deve permitir download de documento por id | Alta |
| RF-07 | O sistema deve retornar erro quando id não existir no download | Alta |
| RF-08 | O sistema deve disponibilizar endpoint de health check | Média |
| RF-09 | O frontend deve consumir o backend via prefixo /api no ambiente de desenvolvimento | Média |
| RF-10 | O frontend deve exibir feedback de sucesso/erro nas operações de upload e download | Média |

## 4. Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF-01 | Backend em Node.js + Express CommonJS |
| RNF-02 | Frontend em React + Vite |
| RNF-03 | Upload salvo localmente em storage com multer diskStorage |
| RNF-04 | Metadados mantidos em memória no backend |
| RNF-05 | Configuração por variáveis de ambiente (12-Factor), incluindo porta e diretório de storage |
| RNF-06 | Arquitetura em camadas: routes -> controllers -> services -> repositories |
| RNF-07 | Testes backend com node:test |
| RNF-08 | Respostas HTTP com códigos e mensagens consistentes |
| RNF-09 | Código simples, legível, sem abstrações desnecessárias |
| RNF-10 | Tempo de resposta para operações de metadados em memória deve ser adequado para uso local de desenvolvimento |

## 5. Modelo de dados (metadados do documento)

### Entidade: DocumentMetadata

| Campo | Tipo | Obrigatório | Regra | Exemplo |
| --- | --- | --- | --- | --- |
| id | string | Sim | UUID ou identificador único equivalente | d2a4f2d8-0c90-4f76-8d91-0cf2a7fd3f3f |
| originalName | string | Sim | Nome original recebido no upload | contrato.pdf |
| storedName | string | Sim | Nome físico salvo no storage | 1722862000000-contrato.pdf |
| mimeType | string | Sim | MIME detectado no upload | application/pdf |
| size | number | Sim | Tamanho em bytes | 1048576 |
| uploadedAt | string | Sim | ISO 8601 UTC | 2026-08-05T14:25:33.120Z |
| owner | string | Sim | Identificador simples do usuário | user-123 |
| storagePath | string | Sim | Caminho relativo no backend/storage | documents/1722862000000-contrato.pdf |

### Regras de dados
- id deve ser único no repositório em memória.
- storagePath deve apontar para arquivo existente no filesystem no momento do cadastro.
- owner não pode ser vazio.
- size deve ser maior que 0.
- uploadedAt deve ser definido no backend, não confiado ao cliente.

## 6. Contratos de API

### Base URL
- Desenvolvimento backend: http://localhost:3000
- Desenvolvimento frontend via proxy: chamadas para /api conforme vite.config.js

---

### GET /health

**Objetivo**  
Verificar disponibilidade do backend.

**Request**
- Sem parâmetros.

**Response 200**
```json
{
  "status": "ok"
}
```

---

### POST /upload

**Objetivo**  
Receber um arquivo e registrar seus metadados.

**Content-Type**
- multipart/form-data

**Campos**
- file: arquivo binário (obrigatório)
- owner: string (obrigatório)

**Response 201**
```json
{
  "id": "d2a4f2d8-0c90-4f76-8d91-0cf2a7fd3f3f",
  "originalName": "contrato.pdf",
  "storedName": "1722862000000-contrato.pdf",
  "mimeType": "application/pdf",
  "size": 1048576,
  "uploadedAt": "2026-08-05T14:25:33.120Z",
  "owner": "user-123",
  "storagePath": "documents/1722862000000-contrato.pdf"
}
```

**Erros**
- 400 quando file ausente.
- 400 quando owner ausente ou inválido.
- 413 quando arquivo exceder limite configurado.
- 500 para falhas inesperadas de escrita ou processamento.

**Response 400 (exemplo)**
```json
{
  "error": "VALIDATION_ERROR",
  "message": "Arquivo e owner são obrigatórios."
}
```

---

### GET /documents

**Objetivo**  
Listar metadados de documentos cadastrados.

**Query params opcionais**
- owner: filtra documentos por owner.

**Response 200**
```json
[
  {
    "id": "d2a4f2d8-0c90-4f76-8d91-0cf2a7fd3f3f",
    "originalName": "contrato.pdf",
    "storedName": "1722862000000-contrato.pdf",
    "mimeType": "application/pdf",
    "size": 1048576,
    "uploadedAt": "2026-08-05T14:25:33.120Z",
    "owner": "user-123",
    "storagePath": "documents/1722862000000-contrato.pdf"
  }
]
```

**Erros**
- 500 para falhas inesperadas de leitura de metadados.

---

### GET /documents/:id/download

**Objetivo**  
Baixar arquivo por id.

**Path params**
- id: identificador do documento.

**Response 200**
- Corpo binário do arquivo.
- Headers esperados:
  - Content-Type: MIME do arquivo.
  - Content-Disposition: attachment; filename="nome-original.ext"

**Erros**
- 404 quando id não existir nos metadados.
- 410 quando metadado existe, mas arquivo físico não existe mais.
- 500 para falhas inesperadas na leitura.

**Response 404 (exemplo)**
```json
{
  "error": "DOCUMENT_NOT_FOUND",
  "message": "Documento não encontrado."
}
```

## 7. Decisões arquiteturais

### Decisões
- Separação obrigatória de camadas no backend:
  - routes: definição de endpoints e binding de middleware.
  - controllers: parsing de entrada, validação básica e tradução HTTP.
  - services: regras de negócio (gerar id, montar metadados, aplicar validações de domínio).
  - repositories: persistência local (metadata in-memory + acesso a arquivo local).
- Multer com diskStorage deve ser configurado na borda HTTP (routes/controller), mas regras de negócio permanecem em services.
- Repositório de metadados em memória será singleton por processo para manter simplicidade na fase seed.
- Frontend comunica com backend via /api conforme vite.config.js.
- Ponto de entrada do backend permanece em app.js.

### Riscos
- Perda de metadados ao reiniciar processo (esperado nesta fase).
- Crescimento de memória com alto volume de uploads.
- Inconsistência entre metadado e arquivo físico em caso de falha parcial.
- Concurrency básica: múltiplos uploads simultâneos podem exigir cuidado com nomeação/colisão.
- Falta de autenticação pode permitir owner arbitrário informado por cliente.

### Mitigações
- Nome de arquivo salvo com timestamp + sufixo randômico.
- Verificação de existência de arquivo antes de download.
- Tratamento padronizado de erros no controller.
- Limite de tamanho de upload via configuração.
- Documentação explícita da limitação de metadados em memória.

## 8. Plano de execução em etapas

### Etapa 1 - Configuração base de domínio e contratos
Arquivos/pastas
- Alterar app.js
- Criar módulos nas pastas routes, controllers, services, repositories

Atividades
- Definir contratos internos entre camadas.
- Registrar roteador principal no app.
- Preparar middleware global de erros e JSON.

Critérios de aceite
- App inicializa sem erro com rotas versionadas/organizadas.
- Fluxo de dependências respeita routes -> controllers -> services -> repositories.
- Health check continua funcionando.

---

### Etapa 2 - Upload com multer diskStorage
Arquivos/pastas
- Alterar app.js
- Criar/alterar módulos em routes, controllers, services, repositories
- Usar diretório storage

Atividades
- Configurar multer diskStorage para salvar arquivos localmente.
- Implementar POST /upload com validações de file e owner.
- Persistir metadados em memória.

Critérios de aceite
- Upload válido retorna 201 com metadados completos.
- Upload sem arquivo retorna 400.
- Upload sem owner retorna 400.
- Arquivo físico é criado em backend/storage.

---

### Etapa 3 - Listagem de documentos
Arquivos/pastas
- Alterar módulos em routes, controllers, services, repositories

Atividades
- Implementar GET /documents.
- Implementar filtro opcional por owner.
- Padronizar serialização de metadados.

Critérios de aceite
- Endpoint retorna 200 com array.
- Filtro por owner retorna subconjunto correto.
- Sem documentos, retorna array vazio.

---

### Etapa 4 - Download por id
Arquivos/pastas
- Alterar módulos em routes, controllers, services, repositories

Atividades
- Implementar GET /documents/:id/download.
- Buscar metadado por id e validar existência do arquivo.
- Enviar binário com headers corretos.

Critérios de aceite
- Download válido retorna 200 e arquivo.
- id inexistente retorna 404.
- Arquivo ausente fisicamente retorna 410.

---

### Etapa 5 - Frontend: upload, listagem e download
Arquivos/pastas
- Alterar App.jsx
- Criar módulos em components, pages, services

Atividades
- Implementar componentes de upload, listagem e ação de download.
- Implementar serviço HTTP com fetch para /api.
- Exibir estados de carregamento e erro.

Critérios de aceite
- Usuário envia arquivo e vê item na lista sem recarregar página.
- Usuário inicia download pela UI.
- Erros de API são mostrados com mensagem compreensível.

---

### Etapa 6 - Testes backend (node:test)
Arquivos/pastas
- Alterar app.test.js
- Criar testes adicionais em test

Atividades
- Cobrir cenários de sucesso e erro dos três endpoints funcionais.
- Validar estrutura mínima dos metadados retornados.
- Testar códigos HTTP e mensagens de erro.

Critérios de aceite
- Suite de testes passa em node --test.
- Casos de borda principais cobertos (arquivo ausente, id inexistente, owner inválido).

---

### Etapa 7 - Hardening e documentação
Arquivos/pastas
- Alterar README.md
- Alterar spec-template.md apenas se necessário como referência, mantendo esta spec em arquivo dedicado de projeto
- Revisar arquivos de backend/frontend já criados

Atividades
- Revisar tratamento de erros e mensagens.
- Documentar variáveis de ambiente e passos de execução.
- Validar fluxo manual ponta a ponta.

Critérios de aceite
- README descreve setup, execução e limitações conhecidas.
- Fluxo manual upload -> listagem -> download funciona localmente.
- Limitações da fase (metadados em memória) estão explícitas.

## 9. Variáveis de ambiente propostas

| Variável | Padrão | Uso |
| --- | --- | --- |
| PORT | 3000 | Porta do backend |
| STORAGE_DIR | backend/storage | Diretório base de armazenamento |
| MAX_FILE_SIZE_BYTES | 10485760 | Limite de upload (10 MB) |

## 10. Definição de pronto (DoD)

- Endpoints funcionais implementados e testados.
- Separação de camadas respeitada sem acoplamento indevido.
- Armazenamento local exclusivamente via multer diskStorage.
- Frontend integrado com backend via /api.
- Testes automatizados mínimos passando.
- Documentação atualizada com setup e limitações.
