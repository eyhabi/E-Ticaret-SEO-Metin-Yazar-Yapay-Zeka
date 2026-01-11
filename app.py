import streamlit as st
import google.generativeai as genai
from PIL import Image

# Sayfa Ayarları
st.set_page_config(page_title="E-Com SEO Master", layout="wide")
st.title("🚀 E-Com SEO & Satış Makinesi")

# API Anahtarı Girişi
api_key = st.sidebar.text_input("Gemini API Key", type="password")

if api_key:
    try:
        genai.configure(api_key=api_key)
        
        # Kullanılabilir modelleri otomatik listeleme veya doğrudan en güncelini seçme
        # 'gemini-1.5-flash' yerine bazen sadece 'gemini-1.5-flash-latest' gerekebilir
        model = genai.GenerativeModel('gemini-1.5-flash')

        uploaded_file = st.file_uploader("Ürün fotoğrafını buraya yükleyin...", type=["jpg", "jpeg", "png", "webp"])

        if uploaded_file is not None:
            image = Image.open(uploaded_file)
            st.image(image, caption='Analiz Edilen Ürün', width=300)
            
            if st.button("SEO ve Satış Metinlerini Oluştur"):
                with st.spinner('Analiz ediliyor ve metinler yazılıyor...'):
                    prompt = """
                    Yüklenen görseli analiz et ve şu formatta Türkçe çıktı üret:
                    1. SEO TITLE, 2. META DESCRIPTION, 3. IMAGE ALT TEXTS, 
                    4. DÖNÜŞÜM ODAKLI ÜRÜN METNİ (FAB MODELİ), 
                    5. REKLAM & PAZARLAMA KANCALARI.
                    Profesyonel ve ikna edici bir dil kullan.
                    """
                    # Hata ayıklama için try-except bloğu
                    response = model.generate_content([prompt, image])
                    st.markdown("---")
                    st.markdown(response.text)
    except Exception as e:
        st.error(f"Bir hata oluştu: {e}")
else:
    st.info("Lütfen sol taraftaki menüye API anahtarınızı girerek başlayın.")
