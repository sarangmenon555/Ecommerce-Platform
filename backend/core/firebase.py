import firebase_admin
from firebase_admin import credentials, auth
from django.conf import settings
import os

_firebase_app = None


def get_firebase_app():
    global _firebase_app
    if _firebase_app is None:
        cred_path = settings.FIREBASE_CREDENTIALS_PATH
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            _firebase_app = firebase_admin.initialize_app(cred)
    return _firebase_app


def verify_firebase_token(id_token):
    get_firebase_app()
    decoded_token = auth.verify_id_token(id_token)
    return decoded_token
