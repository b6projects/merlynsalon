# For a photo that is too small: enlarges it and undoes its blur (Richardson-Lucy). It only brings out what the photo holds; no feature is invented.
import cv2, numpy as np

def crisp(photo, width=1500, rounds=10, sigma=3.2, grain=3.5):   # more rounds or a wider sigma make the face look painted
    size = (width, round(photo.shape[0] * width / photo.shape[1])); blur = lambda q, s: cv2.GaussianBlur(q, (0, 0), s); near = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    ycc = cv2.resize(cv2.cvtColor(photo, cv2.COLOR_BGR2YCrCb).astype(np.float32), size, interpolation=cv2.INTER_LANCZOS4)
    y = np.clip(ycc[..., 0], 1, 255); low, high = blur(cv2.erode(y, near), 1) - 5, blur(cv2.dilate(y, near), 1) + 5   # held to the neighbouring brightness, so no halo
    out = y.copy()
    for _ in range(rounds): out = np.clip(out * blur(y / np.maximum(blur(out, sigma), 1), sigma), low, high)
    detail = np.clip(blur(np.abs(blur(y, 2) - blur(y, 7)), 4) / 2.2, .2, 1)                    # skin stays smooth
    ycc[..., 0] = y + (out - y) * detail + blur(np.random.default_rng(1).normal(0, 1, y.shape).astype(np.float32), .8) * grain   # the fine grain of a phone photo
    return cv2.cvtColor(np.clip(ycc, 0, 255).astype(np.uint8), cv2.COLOR_YCrCb2BGR)
