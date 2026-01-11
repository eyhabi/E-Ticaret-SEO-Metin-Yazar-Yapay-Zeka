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
        
        # AKTİF MODELLERİ LİSTELE VE UYGUN OLANI SEÇ
        with st.spinner("Kullanılabilir modeller kontrol ediliyor..."):
            available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
            
            # Öncelik sırasına göre en iyi modeli seçelim
            target_models = ['models/gemini-1.5-flash', 'models/gemini-1.5-flash-latest', 'models/gemini-pro-vision']
            selected_model = None
            
            for target in target_models:
                if target in available_models:
                    selected_model = target
                    break
            
            if not selected_model and available_models:
                selected_model = available_models[0] # Hiçbiri yoksa ilk bulduğunu al
        
        if selected_model:
            st.sidebar.success(f"Aktif Model: {selected_model}")
            model = genai.GenerativeModel(selected_model)

            uploaded_file = st.file_uploader("Ürün fotoğrafını buraya yükleyin...", type=["jpg", "jpeg", "png", "webp"])

            if uploaded_file is not None:
                image = Image.open(uploaded_file)
                st.image(image, caption='Analiz Edilen Ürün', width=300)
                
                if st.button("SEO ve Satış Metinlerini Oluştur"):
                    with st.spinner('Analiz ediliyor...'):
                        prompt = "Bu bir e-ticaret ürünüdür. Lütfen bu ürünü analiz et ve profesyonel, SEO uyumlu bir ürün başlığı, meta açıklaması ve FAB modeli satış metni oluştur. Dili Türkçe olsun."
                        response = model.generate_content([prompt, image])
                        st.markdown("---")
                        st.success("Analiz Tamamlandı!")
                        st.markdown(response.text)
        else:
            st.error("Hesabınızda kullanılabilir model bulunamadı. Lütfen API anahtarınızı kontrol edin.")
            
    except Exception as e:
        st.error(f"Teknik bir sorun oluştu: {e}")
else:
    st.info("Lütfen sol taraftaki menüye API anahtarınızı girerek başlayın.")
