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
        
        # Hata veren satırı bu 'latest' versiyonu ile değiştiriyoruz
        # Bu, sunucudaki en güncel ve erişilebilir flash modelini seçer
        model = genai.GenerativeModel('gemini-1.5-flash-latest')

        uploaded_file = st.file_uploader("Ürün fotoğrafını buraya yükleyin...", type=["jpg", "jpeg", "png", "webp"])

        if uploaded_file is not None:
            image = Image.open(uploaded_file)
            st.image(image, caption='Analiz Edilen Ürün', width=300)
            
            if st.button("SEO ve Satış Metinlerini Oluştur"):
                with st.spinner('Analiz ediliyor...'):
                    # Görsel analizi için sistem komutu
                    prompt = "Bu bir e-ticaret ürünüdür. Lütfen bu ürünü analiz et ve profesyonel, SEO uyumlu bir ürün başlığı, meta açıklaması ve FAB modeli satış metni oluştur. Dili Türkçe olsun."
                    
                    response = model.generate_content([prompt, image])
                    st.markdown("---")
                    st.success("Analiz Tamamlandı!")
                    st.markdown(response.text)
                    
    except Exception as e:
        # Hata mesajını daha detaylı görmenizi sağlar
        st.error(f"Teknik bir sorun oluştu: {e}")
        st.info("İpucu: Eğer model hala bulunamadı diyorsa, API Key'inizin Gemini 1.5 Flash erişimine açık olduğundan emin olun.")
else:
    st.info("Lütfen sol taraftaki menüye API anahtarınızı girerek başlayın.")
