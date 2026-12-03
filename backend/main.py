from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from auth import hash_password, verify_password, create_token, read_token
import os
import mysql.connector
import certifi

security = HTTPBearer()


class SignupBody(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=20)


class LoginBody(BaseModel):
    email: EmailStr
    password: str


# Load environment variables
load_dotenv()

# Define allowed origins for CORS
origins = [
    o.strip()
    for o in os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
]

# Initialize FastAPI app
app = FastAPI()

# Add CORS middleware to allow cross-origin requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define a dependency to get the current user ID from the JWT token
def get_current_user_id(
    creds: HTTPAuthorizationCredentials = Depends(security),
) -> int:
    user_id = read_token(creds.credentials)
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user_id

# Define a function to establish a connection to the MySQL database
@app.get("/")
def read_root():
    return {"message": "Welcome to the Mine Api!"}


# Define a function to establish a connection to the MySQL database
def get_connection():
    options = dict(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
    )
    if os.getenv("DB_SSL") == "true":
        options["ssl_ca"] = certifi.where()
        options["ssl_verify_cert"] = True
    return mysql.connector.connect(**options)

# Define API endpoints for retrieving dramas, genres, and recommendations
@app.get("/dramas")
def get_dramas():
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM dramas ORDER BY year DESC LIMIT 20")
    dramas = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"dramas": dramas}


# Define an API endpoint to retrieve all genres from the database
@app.get("/genres")
def get_genres():
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM genres")
    genres = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"genres": genres}


# Define an API endpoint to retrieve dramas by genre from the database
@app.get("/dramas/by-genre")
def get_dramas_by_genre(genre: str):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "SELECT d.* FROM dramas d JOIN drama_genres dg ON d.id = dg.drama_id JOIN genres g ON dg.genre_id = g.id WHERE g.name = %s ORDER BY d.year DESC,d.rating DESC",
        (genre,),
    )
    dramas = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"dramas": dramas}


# Define an API endpoint to search for dramas by name from the database
@app.get("/dramas/search")
def search_dramas(q: str):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "SELECT * FROM dramas WHERE name LIKE %s ORDER BY year DESC LIMIT 50",
        (f"%{q}%",),
    )
    dramas = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"dramas": dramas}


# Define an API endpoint to retrieve dramas by a list of IDs from the database
@app.get("/dramas/by-ids")
def get_dramas_by_ids(ids: list[int] = Query([])):
    if not ids:
        return {"dramas": []}
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    placeholders = ",".join(["%s"] * len(ids))
    cursor.execute(f"SELECT * FROM dramas WHERE id IN ({placeholders})", tuple(ids))
    dramas = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"dramas": dramas}


# Define an API endpoint to retrieve a specific drama by its ID from the database
@app.get("/dramas/{drama_id}")
def get_drama_by_id(drama_id: int):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM dramas WHERE id = %s", (drama_id,))
    drama = cursor.fetchone()
    cursor.close()
    connection.close()
    if not drama:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"drama": drama}


# Define an API endpoint to retrieve drama recommendations based on shared genres
@app.get("/dramas/{drama_id}/recommendations")
def get_drama_recommendations(drama_id: int):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "SELECT d.* , COUNT(*) AS shared_genres, GROUP_CONCAT(g.name) AS matched_genres FROM dramas d JOIN drama_genres dg ON d.id = dg.drama_id JOIN genres g ON g.id = dg.genre_id WHERE dg.genre_id IN (SELECT genre_id FROM drama_genres WHERE drama_id = %s) AND d.id != %s GROUP BY d.id ORDER BY shared_genres DESC, d.rating DESC LIMIT 10",
        (drama_id, drama_id),
    )
    recommendations = cursor.fetchall()
    cursor.close()
    connection.close()
    if not recommendations:
        raise HTTPException(status_code=404, detail="No recommendations found")
    return {"recommendations": recommendations}


# Define an API endpoint to retrieve drama recommendations based on a list of liked dramas
@app.get("/recommendations")
def get_recommendations(liked: list[int] = Query([])):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    if not liked:
        cursor.execute("SELECT * FROM dramas ORDER BY viewership_rate DESC LIMIT 10")
        recommendations = cursor.fetchall()
        cursor.close()
        connection.close()
        return {"dramas": recommendations}
    placeholders = ",".join(["%s"] * len(liked))
    cursor.execute(
        f"SELECT d.* , COUNT(*) AS shared_genres, GROUP_CONCAT(g.name) AS matched_genres FROM dramas d JOIN drama_genres dg ON d.id = dg.drama_id  JOIN genres g ON g.id = dg.genre_id WHERE dg.genre_id IN (SELECT genre_id FROM drama_genres WHERE drama_id IN ({placeholders}) ) AND d.id NOT IN ({placeholders})  GROUP BY d.id  ORDER BY shared_genres DESC, d.rating DESC  LIMIT 20",
        tuple(liked + liked),
    )
    recommendations = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"dramas": recommendations}


@app.post("/signup")
def signup(body: SignupBody):
    email = (
        body.email.lower()
    )  # store emails lowercase so Ann@x.com and ann@x.com match
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)

    # 1. Refuse a repeat email (close first, because raise ends the function)
    cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
    if cursor.fetchone():
        cursor.close()
        connection.close()
        raise HTTPException(status_code=409, detail="Email already registered")

    # 2. Save the user with a hash, never the password
    cursor.execute(
        "INSERT INTO users (email, password_hash) VALUES (%s, %s)",
        (email, hash_password(body.password)),
    )
    new_id = cursor.lastrowid
    connection.commit()  # without this the user is never saved
    cursor.close()
    connection.close()

    # 3. Log them in straight away
    return {"token": create_token(new_id)}


@app.post("/login")
def login(body: LoginBody):
    email = body.email.lower()  # store emails lowercase so
    password = body.password
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT id, password_hash FROM users WHERE email = %s", (email,))
    user = cursor.fetchone()
    if not user:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(password, user["password_hash"]):
        cursor.close()
        connection.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")
    cursor.close()
    connection.close()
    return {"token": create_token(user["id"])}


@app.get("/me")
def get_me(user_id: int = Depends(get_current_user_id)):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT id, email FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    cursor.close()
    connection.close()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"user": user}


@app.get("/me/likes")
def get_likes(user_id: int = Depends(get_current_user_id)):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "SELECT d.* FROM dramas d JOIN user_likes ul ON d.id = ul.drama_id WHERE ul.user_id = %s",
        (user_id,),
    )
    liked_dramas = cursor.fetchall()
    cursor.close()
    connection.close()
    return {"liked_dramas": liked_dramas}


@app.post("/likes/{dramas_id}")
def add_like(dramas_id: int, user_id: int = Depends(get_current_user_id)):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "SELECT * FROM dramas WHERE id = %s",
        (dramas_id,),
    )
    drama = cursor.fetchone()
    if not drama:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=404, detail="Drama not found")
    cursor.execute(
        "INSERT IGNORE INTO user_likes (user_id, drama_id) VALUES (%s, %s)",
        (user_id, dramas_id),
    )
    connection.commit()
    cursor.close()
    connection.close()
    return {"message": "Drama liked successfully"}


@app.delete("/likes/{dramas_id}")
def remove_like(dramas_id: int, user_id: int = Depends(get_current_user_id)):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)
    cursor.execute(
        "DELETE FROM user_likes WHERE user_id = %s AND drama_id = %s",
        (user_id, dramas_id),
    )
    connection.commit()
    cursor.close()
    connection.close()
    return {"message": "Drama unliked successfully"}


class ChangePasswordBody(BaseModel):
    old_password: str
    new_password: str = Field(min_length=8, max_length=20)


@app.post("/change-password")
def change_password(
    body: ChangePasswordBody,
    user_id: int = Depends(get_current_user_id),
):
    connection = get_connection()
    cursor = connection.cursor(dictionary=True)

    cursor.execute("SELECT password_hash FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()

    if not user:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(body.old_password, user["password_hash"]):
        cursor.close()
        connection.close()
        raise HTTPException(status_code=401, detail="Old password is incorrect")

    cursor.execute(
        "UPDATE users SET password_hash = %s WHERE id = %s",
        (hash_password(body.new_password), user_id),
    )
    connection.commit()
    cursor.close()
    connection.close()

    return {"message": "Password changed successfully"}