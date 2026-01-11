import streamlit as st
import google.generativeai as genai
from PIL import Image

# Sayfa Ayarları
st.set_page_config(page_title="E-Com SEO Master", layout="wide")
st.title("🚀 E-Com SEO & Satış Makinesi")

# API Anahtarı Girişi (Buraya kendi anahtarınızı da gömebilirsiniz)
api_key = st.sidebar.text_input("AIzaSyBWjwgudpCUCw3jYGo0k_ELvbX0mbTWLlA", type="password")

if api_key:
    genai.configure(api_key=api_key)
   model = genai.GenerativeModel(model_name="models/gemini-1.5-flash") # Hızlı ve ekonomik model

    uploaded_file = st.file_uploader("Ürün fotoğrafını buraya yükleyin...", type=["jpg", "jpeg", "png", "webp"])

    if uploaded_file is not None:
        image = Image.open(uploaded_file)
        st.image(image, caption='Analiz Edilen Ürün', width=300)
        
        if st.button("SEO ve Satış Metinlerini Oluştur"):
            with st.spinner('Analiz ediliyor ve metinler yazılıyor...'):
                # Sizin sistem talimatınız (Prompt)
                prompt = """
                Yüklenen görseli analiz et ve şu formatta çıktı üret:
                1. SEO TITLE, 2. META DESCRIPTION, 3. IMAGE ALT TEXTS, 
                4. DÖNÜŞÜM ODAKLI ÜRÜN METNİ (FAB MODELİ), 
                5. REKLAM & PAZARLAMA KANCALARI.
                Profesyonel ve ikna edici bir dil kullan.
                """
                response = model.generate_content([prompt, image])
                st.markdown("---")
                st.markdown(response.text)
else:
    st.info("Lütfen sol tarafa API anahtarınızı girerek başlayın.")
