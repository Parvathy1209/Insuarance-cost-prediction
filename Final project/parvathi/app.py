from flask import Flask, render_template, request
import joblib
import numpy as np
import os

app = Flask(__name__)

# Resolve the model path relative to this file to avoid CWD issues
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'insurance_model.pkl')

try:
    model = joblib.load(MODEL_PATH)
except Exception as e:
    model = None
    load_error = e

@app.route('/')
def home():
    return render_template('index.html', prediction_text=None)

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if model is None:
            raise RuntimeError(f"Model failed to load from: {MODEL_PATH}. Error: {load_error}")
        age = float(request.form['age'])
        sex = float(request.form['sex'])        # 0=male, 1=female
        bmi = float(request.form['bmi'])
        smoker = float(request.form['smoker'])  # 0=no, 1=yes
        region = float(request.form['region'])  # 1-4

        input_features = np.array([[age, sex, bmi, smoker, region]])
        prediction = model.predict(input_features)
        predicted_cost = float(prediction[0])

        # Simple risk scoring combining cost and lifestyle indicators
        risk_points = 0
        risk_factors = []
        if smoker == 1.0:
            risk_points += 2
            risk_factors.append('Smoker')
        if bmi >= 30:
            risk_points += 2
            risk_factors.append('Obesity (BMI ≥ 30)')
        elif bmi >= 25:
            risk_points += 1
            risk_factors.append('Overweight (BMI 25–29.9)')
        if age >= 60:
            risk_points += 1
            risk_factors.append('Age ≥ 60')
        # Cost-based threshold (tune as needed for your model scale)
        if predicted_cost >= 25000:
            risk_points += 2
        elif predicted_cost >= 15000:
            risk_points += 1

        if risk_points >= 3:
            risk_level = 'high'
        elif risk_points == 2:
            risk_level = 'medium'
        else:
            risk_level = 'low'

        return render_template(
            'index.html',
            prediction_text=f'Predicted Insurance Cost: {predicted_cost:.2f}',
            predicted_cost=predicted_cost,
            risk_level=risk_level,
            risk_factors=risk_factors
        )
    except Exception as e:
        return render_template('index.html', prediction_text=f'Error: {e}')

@app.route('/health')
def health():
    return {"status": "ok", "model_loaded": model is not None}

if __name__ == '__main__':
    # Bind to all interfaces so you can open it from phone/another device on same network
    # Visit http://127.0.0.1:5000 on this PC, or http://<your-ip>:5000 from other devices
    app.run(host='0.0.0.0', port=5000, debug=True)
