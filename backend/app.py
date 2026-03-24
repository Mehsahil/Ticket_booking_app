from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory data
movies = [
    {"id": 1, "title": "Stree 2", "price": 200, "image": "https://d32qys9a6wm9no.cloudfront.net/images/movies/poster/e4/474219a925254885b6326de776ba142d_original.jpg?t=1721809969"},
    {"id": 2, "title": "Bhediya", "price": 200, "image": "https://image.tmdb.org/t/p/original/iZtq44ZmxBW0E3tAeLG6UdJe9aj.jpg"},
    {"id": 3, "title": "Jurassic World Rebirth", "price": 200, "image": "https://dx35vtwkllhj9.cloudfront.net/universalstudios/jurassic-world-rebirth/images/regions/us/updates1/onesheet.jpg"},
    {"id": 4, "title": "The Wolf of Wall Street", "price": 200, "image": "https://upload.wikimedia.org/wikipedia/en/d/d8/The_Wolf_of_Wall_Street_%282013%29.png"}
]

bookings = []

@app.route('/api/movies', methods=['GET'])
def get_movies():
    return jsonify(movies)

@app.route('/api/book', methods=['POST'])
def create_booking():
    data = request.json
    # data expects {name, phone, cart: [{title, qty, total}]}
    bookings.append(data)
    return jsonify({"status": "Success", "booking_id": len(bookings)}), 201

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
