# FraudWatch avec HBase

Application de détection de fraudes bancaires : un tableau de bord et un explorateur sur **15 000 000 de
transactions stockées dans Apache HBase**, et un modèle Random Forest qui analyse une transaction saisie à la main.

| Partie | Technologies | Port |
|---|---|---|
| `frontend/` | React 19, TypeScript, Vite, Material UI | 3000 |
| `backend/` | Java 17, Spring Boot 3.2, client HBase | 8081 |
| `ml-service/` | Python, FastAPI, scikit-learn (Random Forest) | 8000 |
| `hbase/` | scripts Python de chargement, configuration HBase | 2181 (ZooKeeper), 9090 (Thrift) |

```
React  ──►  Spring Boot  ──►  HBase (transactions, index, statistiques, historique)
                  └───────►  FastAPI (prédiction)
```

## Fonctionnalités

- **Dashboard** : totaux, taux de fraude par moment de la journée, par montant et par type de client
- **Transactions** : recherche par ID, filtres par montant et par statut, tri par montant, export CSV
- **Analyse Fraudes** : prédiction du modèle pour une transaction, avec la probabilité et le seuil de décision
- **Historique** : toutes les analyses faites, enregistrées dans HBase

## Installation

Il faut **Docker Desktop**, **Java 17**, **Node.js 20.19 ou plus** et **Python 3.10 ou plus**.
Maven est fourni par `mvnw`. Les commandes sont pour PowerShell, depuis la racine du projet.

### 1. Lancer HBase

```powershell
docker run -d --name hbase-java -h hbase-java -p 2181:2181 -p 9090:9090 -p 16000:16000 -p 16010:16010 -p 16201:16201 -p 16301:16301 harisekhon/hbase
docker cp hbase/hbase-site.xml hbase-java:/hbase/conf/hbase-site.xml
docker restart hbase-java
```

Ajouter ensuite cette ligne à `C:\Windows\System32\drivers\etc\hosts` (en administrateur), car le client Java
se connecte au nom du conteneur :

```
127.0.0.1 hbase-java
```

L'interface web de HBase est sur http://localhost:16010.

> Ne pas supprimer le conteneur avec `docker rm` : les données sont dans son volume.
> Pour l'arrêter et le relancer : `docker stop hbase-java`, puis `docker start hbase-java`.

### 2. Créer les tables

Ouvrir `docker exec -it hbase-java hbase shell`, puis :

```
create 'transactions', 't', 'f', SPLITS => ['1','2','3','4','5','6','7','8','9']
create 'tx_index', 'i', SPLITS => ['1','2','3','4','5','6','7','8','9']
create 'stats', 'c'
create 'prediction_history', 'p'
```

### 3. Charger les données

Le dataset (5 Go) est trop gros pour GitHub. Placer `credit_card_fraud.csv` et `credit_card_fraud.parquet`
à la racine du projet, puis :

```powershell
pip install happybase pyarrow
python hbase/bulk_load.py
python hbase/extra_stats.py
```

`bulk_load.py` charge le CSV par tranches d'un million de lignes (environ 5 minutes chacune). Après une
interruption, la même commande reprend à la tranche suivante. Il faut au moins 8 Go libres sur `C:`.

**Sans le dataset**, l'application démarre quand même : tant que HBase est vide ou arrêté, le backend affiche
des données de démonstration. Si HBase est arrêté, la première page met environ 30 secondes à s'afficher. Les taux par montant,
les taux par type de client et l'historique des analyses ont besoin de HBase.

### 4. Lancer l'application

Chaque partie dans son propre terminal :

```powershell
cd ml-service
pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

```powershell
cd frontend
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Modèle de données HBase

| Table | Clé de ligne | Contenu |
|---|---|---|
| `transactions` | `{sel}_{transaction_id}` | les 34 colonnes du dataset, familles `t` (transaction) et `f` (variables du modèle) |
| `tx_index` | `{sel}_{is_fraud}_{centimes sur 12 chiffres}_{transaction_id}` | index trié par montant |
| `stats` | `global`, `seg#…`, `bin#…`, `time#…` | compteurs du dashboard, calculés au chargement |
| `prediction_history` | `{Long.MAX - date}_{uuid}` | analyses, de la plus récente à la plus ancienne |

- **Le sel** (`crc32(transaction_id) % 10`) répartit les lignes sur 10 régions, pour que les écritures ne
  tombent pas toutes sur la même.
- **`tx_index`** existe parce que HBase ne trie que par clé de ligne : pour trier ou filtrer par montant, le
  montant doit être dans la clé.
- **`stats`** évite de parcourir 15 millions de lignes à chaque ouverture du dashboard.
- **La pagination** se fait avec un curseur : chaque page renvoie un `nextCursor` à passer à la suivante. Avec un
  filtre par montant, `totalElements` vaut `-1`, car compter demanderait de tout parcourir.

## API

| Méthode | Chemin | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | totaux et taux de fraude |
| `GET` | `/api/dashboard/transaction-trends` | statistiques par moment de la journée |
| `GET` | `/api/dashboard/segment-stats` | statistiques par type de client |
| `GET` | `/api/dashboard/amount-bin-stats` | statistiques par tranche de montant |
| `GET` | `/api/transactions` | liste filtrée et paginée |
| `GET` | `/api/transactions/{id}` | détail d'une transaction |
| `GET` | `/api/transactions/export` | export CSV |
| `POST` | `/api/predict` | analyse d'une transaction, enregistrée dans l'historique |
| `GET`, `DELETE` | `/api/predict/history` | lire ou vider l'historique |
| `GET` | `/api/monitoring/status` | état de la connexion à HBase |

## Configuration

| Variable d'environnement | Valeur par défaut | Rôle |
|---|---|---|
| `HBASE_ZOOKEEPER_QUORUM` | `localhost` | adresse de ZooKeeper |
| `HBASE_ZOOKEEPER_PORT` | `2181` | port de ZooKeeper |
| `SECURITY_PASSWORD` | `changeme` | mot de passe Spring Security de l'utilisateur `admin` |
| `VITE_API_BASE_URL` | `http://localhost:8081` | adresse du backend, dans `frontend/.env` (voir `.env.example`) |

## Tests

```powershell
cd backend
.\mvnw.cmd test
```

Les tests n'ont pas besoin de HBase.
