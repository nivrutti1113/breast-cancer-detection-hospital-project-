
import tensorflow as tf
import numpy as np
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array
import json, os

CLASS_INDICES_PATH = 'model/class_indices.json'

def load_model(path='model/trained_model.h5'):
    m = load_model(path)
    if os.path.exists(CLASS_INDICES_PATH):
        with open(CLASS_INDICES_PATH,'r') as f:
            class_indices = json.load(f)
    else:
        class_indices = {'0':0,'1':1}
    return m, class_indices

def preprocess_image(pil_img, img_size=224):
    pil_img = pil_img.resize((img_size, img_size))
    arr = img_to_array(pil_img) / 255.0
    return np.expand_dims(arr, axis=0)

import tensorflow.keras.backend as K
def make_gradcam(model, img_tensor, last_conv_layer_name=None):
    if last_conv_layer_name is None:
        for layer in reversed(model.layers):
            if 'conv' in layer.name:
                last_conv_layer_name = layer.name
                break
    grad_model = tf.keras.models.Model([model.inputs], [model.get_layer(last_conv_layer_name).output, model.output])
    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_tensor)
        pred_index = tf.argmax(predictions[0])
        class_channel = predictions[:, pred_index]
    grads = tape.gradient(class_channel, conv_outputs)
    pooled_grads = tf.reduce_mean(grads, axis=(0,1,2))
    conv_outputs = conv_outputs[0]
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)
    heatmap = tf.maximum(heatmap, 0) / (tf.math.reduce_max(heatmap) + 1e-8)
    heatmap = tf.image.resize(heatmap[..., tf.newaxis], (img_tensor.shape[1], img_tensor.shape[2]))
    heatmap = tf.squeeze(heatmap).numpy()
    import numpy as np
    heatmap = np.uint8(255 * heatmap)
    from PIL import Image
    hm_img = Image.fromarray(heatmap).convert('L').resize((img_tensor.shape[2], img_tensor.shape[1]))
    hm_rgb = hm_img.convert('RGB')
    return np.array(hm_rgb)
