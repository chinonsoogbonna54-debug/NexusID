from flask import Flask, render_template, request, redirect, session, url_for, jsonify
import os
import face_recognition
import cv2
import numpy as np
import base64


app = Flask(__name__)


app.secret_key = os.urandom(24)
KNOWN_FACES_DIR = os.path.join(os.path.dirname(__file__), 'known_faces')

os.makedirs(KNOWN_FACES_DIR, exist_ok=True)


@app.route("/")
def index():
     try:
           return render_template('index.html')
     except Exception as e:
        return f"ERROR:{e}"
     


@app.route("/register", methods=["GET","POST"])
def register():
     if request.method == "POST":
        try:
            data = request.get_json()

            name = data['name']
            image_data = data['image']

            image_data = image_data.split(',')[1]
            image_bytes = base64.b64decode(image_data)
            image_array = np.frombuffer(image_bytes, dtype=np.uint8)
            image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)


            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            encodings = face_recognition.face_encodings(rgb_image)

            if len(encodings) == 0:
                 return jsonify({'success': False, 'error': 'No face found in the image'})
            
            image_path = os.path.join(KNOWN_FACES_DIR, f"{name}.jpg")
            cv2.imwrite(image_path, image)

            return jsonify({'success': True, 'message': f'{name}  your info is  saved!'})






         
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)})
     
     else:
      return render_template('register.html')
          





@app.route("/recognize", methods=["GET","POST"])
def recognize():
     if request.method == "POST":
        try:
            data = request.get_json()
            image_data = data['image']

            
            image_data = image_data.split(',')[1]
            image_bytes = base64.b64decode(image_data)
            image_array = np.frombuffer(image_bytes, dtype=np.uint8)
            image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

            rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            encodings = face_recognition.face_encodings(rgb_image)


            if len(encodings) == 0:
                 return jsonify({'success': False, 'error': 'No face found'})
            
            known_encodings = []
            known_names = []

            for filename in os.listdir(KNOWN_FACES_DIR):
                if filename.endswith('.jpg'):
                    # get the person's name from the filename (remove .jpg)
                    person_name = os.path.splitext(filename)[0]
                    
                    # load the saved image
                    known_image = face_recognition.load_image_file(
                        os.path.join(KNOWN_FACES_DIR, filename)
                    )
                    
                    # get their encoding
                    known_encoding = face_recognition.face_encodings(known_image)
                    
                    if len(known_encoding) > 0:
                        known_encodings.append(known_encoding[0])
                        known_names.append(person_name)


            matches = face_recognition.compare_faces(known_encodings, encodings[0])

            if True in matches:
                name = known_names[matches.index(True)]
                return jsonify({'success': True, 'name': name})
            else:
                return jsonify({'success': True, 'name': 'Unknown'})


        except Exception as e:
                return jsonify({'success': False, 'error': str(e)})
     else:
         return render_template('recognize.html')
         






if __name__ == "__main__":   # always last
     app.run(debug=True)