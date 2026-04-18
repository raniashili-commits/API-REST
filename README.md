@"
# TP6 - API REST et GraphQL avec RxDB

## Description
API REST et GraphQL pour la gestion des utilisateurs et de leurs appareils (devices), avec persistance locale via RxDB.

## Technologies utilisées
- Node.js + Express
- GraphQL (graphql, graphql-http)
- RxDB + RxJS + LokiJS
- Insomnia (tests)

## Structure du projet
api-rest-graphql-rxdb/
├── db.js
├── schema.gql
├── server.js
├── userResolver.js
└── README.md
## Installation

### 1. Cloner le projet
```bash
git clone https://github.com/TON_USERNAME/api-rest-graphql-rxdb.git
cd api-rest-graphql-rxdb
```

### 2. Installer les dependances
```bash
npm install
```

### 3. Lancer le serveur
```bash
node server.js
```

Le serveur demarre sur http://localhost:5000

## Routes REST

### Users
| Methode | Route | Description |
|---------|-------|-------------|
| GET | /users | Lister tous les users |
| GET | /users/:id | Recuperer un user |
| POST | /users | Creer un user |
| PUT | /users/:id | Modifier un user |
| DELETE | /users/:id | Supprimer un user |

### Devices
| Methode | Route | Description |
|---------|-------|-------------|
| GET | /devices | Lister tous les devices |
| GET | /users/:userId/devices | Devices d'un user |
| GET | /devices/:id | Recuperer un device |
| POST | /users/:userId/devices | Creer un device |
| PUT | /devices/:id | Modifier un device |
| DELETE | /devices/:id | Supprimer un device |

## GraphQL

Point d'entree : POST http://localhost:5000/graphql

### Queries
```graphql
{ users { id name email } }
{ user(id: "...") { id name email } }
{ devices { id name type status } }
{ devicesByUser(userId: "...") { id name type } }
```

### Mutations
```graphql
mutation {
  addUser(name: "Ali", email: "ali@example.com", password: "123456") {
    id name email
  }
}

mutation {
  addDevice(userId: "...", name: "Laptop", type: "laptop", serialNumber: "SN-001", status: "active") {
    id name type status
  }
}

mutation {
  deleteUser(id: "...")
}
```

## Regles metier
- Un device ne peut pas exister sans utilisateur
- La suppression d'un utilisateur supprime automatiquement tous ses devices
- Les routes REST et les resolveurs GraphQL partagent les memes fonctions metier

