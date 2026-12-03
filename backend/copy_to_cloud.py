import os

import certifi
import mysql.connector
from dotenv import load_dotenv

load_dotenv()  

TABLES = {
    "dramas": ["id", "name", "rating", "viewership_rate", "director",
               "writer", "year", "episodes", "network"],
    "genres": ["id", "name"],
    "actors": ["id", "name"],
    "drama_genres": ["drama_id", "genre_id"],
    "drama_actors": ["drama_id", "actor_id"],
}
BATCH = 500

local = mysql.connector.connect(
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", "3306")),
    user=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    database=os.getenv("DB_NAME"),
)
cloud = mysql.connector.connect(
    host=os.getenv("CLOUD_HOST"),
    port=int(os.getenv("CLOUD_PORT", "4000")),
    user=os.getenv("CLOUD_USER"),
    password=os.getenv("CLOUD_PASSWORD"),
    database=os.getenv("CLOUD_DB", "kdrama_app"),
    ssl_ca=certifi.where(),
    ssl_verify_cert=True,
    use_pure=True,
)

src = local.cursor()
dst = cloud.cursor()

dst.execute("SELECT COUNT(*) FROM dramas")
if dst.fetchone()[0] != 0:
    raise SystemExit("The cloud dramas table isn't empty. Truncate the tables first.")

for table, columns in TABLES.items():
    cols = ", ".join(columns)
    marks = ", ".join(["%s"] * len(columns))
    src.execute(f"SELECT {cols} FROM {table}")
    rows = src.fetchall()
    for i in range(0, len(rows), BATCH):
        dst.executemany(
            f"INSERT INTO {table} ({cols}) VALUES ({marks})",
            rows[i : i + BATCH],
        )
        cloud.commit()
    print(f"{table}: copied {len(rows)} rows")

src.close()
dst.close()
local.close()
cloud.close()