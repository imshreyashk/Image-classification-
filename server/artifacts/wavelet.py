import numpy as np 
import cv2 
import pywt 

def w2d(img, mode='haar', level=1):
    imArray = img

    # FIX 1: Add underscore to the color constant (standard OpenCV constant)
    # Note: If your image is loaded as BGR (OpenCV default), you might need COLOR_BGR2GRAY.
    imArray = cv2.cvtColor(imArray, cv2.COLOR_RGB2GRAY)
    
    imArray = np.float32(imArray)
    
    # FIX 2: Corrected typo: 'immArray' should be 'imArray' for normalization
    imArray /= 255

    coeffs = pywt.wavedec2(imArray, mode, level=level)

    coeffs_H = list(coeffs)
    coeffs_H[0] *= 0

    imArray_H = pywt.waverec2(coeffs_H, mode)
    imArray_H *= 255
    
    # FIX 3: Corrected typo: 'np.unit8' should be 'np.uint8' (unsigned integer 8-bit)
    imArray_H = np.uint8(imArray_H)

    return imArray_H
