
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from PIL import Image
import io
from model_utils import load_model, preprocess_image, make_gradcam

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_methods=['*'], allow_headers=['*'])

MODEL_PATH = 'model/trained_model.h5'

model, class_indices = load_model(MODEL_PATH)

@app.post('/predict')
async def predict_route(file: UploadFile = File(...)):
    contents = await file.read()
    try:
        img = Image.open(io.BytesIO(contents)).convert('RGB')
    except Exception as e:
        raise HTTPException(status_code=400, detail='Invalid image')
    x = preprocess_image(img)
    probs = model.predict(x)[0]
    idx = int(np.argmax(probs))
    confidence = float(np.max(probs))
    inv_map = {v:k for k,v in class_indices.items()}
    label = inv_map.get(idx, str(idx))
    return {'label': label, 'confidence': confidence, 'raw_probs': probs.tolist()}

@app.post('/gradcam')
async def gradcam_route(file: UploadFile = File(...)):
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert('RGB')
    x = preprocess_image(img)
    heatmap = make_gradcam(model, x)
    import base64
    from io import BytesIO
    buf = BytesIO()
    Image.fromarray(heatmap).save(buf, format='PNG')
    b64 = base64.b64encode(buf.getvalue()).decode('utf-8')
    return {'heatmap': b64}

if __name__ == '__main__':
    uvicorn.run('main:app', host='0.0.0.0', port=8000, reload=True)
