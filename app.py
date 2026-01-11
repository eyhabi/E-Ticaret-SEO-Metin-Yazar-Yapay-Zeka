import streamlit as st
import google.generativeai as genai
from PIL import Image
import pandas as pd
from io import BytesIO

# Sayfa Ayarları
st.set_page_config(page_title="E-Com SEO Master PRO", layout="wide")

# --- LOGO VE BAŞLIK ---
# Not: 'logo.png' dosyasını GitHub'a yüklerseniz burada görünür. 
# Şimdilik profesyonel bir ikon ve başlık kullanıyoruz.
st.markdown("# 🚀 E-Com SEO & Satış Makinesi PRO")
st.info("Trendyol, Hepsiburada ve Google SEO Uyumlu İçerik Üretici")

# API Anahtarı Girişi
api_key = st.sidebar.text_input("Gemini API Key", type="password")
platform = st.sidebar.selectbox("Hedef Platform", ["Genel SEO", "Trendyol", "Hepsiburada", "Amazon"])

if api_key:
    try:
        genai.configure(api_key=api_key)
        
        # Akıllı Model Seçici
        available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        target_models = ['models/gemini-1.5-flash', 'models/gemini-1.5-flash-latest']
        selected_model = next((t for t in target_models if t in available_models), available_models[0] if available_models else None)
        
        if selected_model:
            model = genai.GenerativeModel(selected_model)
            uploaded_file = st.file_uploader("Ürün fotoğrafını yükleyin...", type=["jpg", "jpeg", "png", "webp"])

            if uploaded_file is not None:
                image = Image.open(uploaded_file)
                st.image(image, caption='Analiz Edilen Ürün', width=300)
                
                if st.button("SEO ve Satış Metinlerini Oluştur"):
                    with st.spinner(f'{platform} formatına göre analiz ediliyor...'):
                        # ÖZELLEŞTİRİLMİŞ PROMPT
                        prompt = f"""
                        Bu bir e-ticaret ürünüdür. Analiz et ve {platform} platformu kurallarına uygun:
                        1. SEO Başlığı (Marka + Model + En Önemli Özellik),
                        2. Meta Açıklaması (Tıklama odaklı),
                        3. Ürün Alt Metinleri,
                        4. FAB Modeli Ürün Açıklaması (Özellik-Avantaj-Fayda),
                        5. 5 Adet Dikkat Çekici Bullet Point oluştur.
                        Dili Türkçe olsun. Yanıtı net bölümler halinde ver.
                        """
                        
                        response = model.generate_content([prompt, image])
                        sonuc_metni = response.text
                        st.markdown("---")
                        st.markdown(sonuc_metni)

                        # EXCEL'E AKTAR HAZIRLIĞI
                        df = pd.DataFrame({
                            "Platform": [platform],
                            "Analiz Sonucu": [sonuc_metni]
                        })
                        
                        output = BytesIO()
                        with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
                            df.to_excel(writer, index=False, sheet_name='Ürün Analizi')
                        
                        st.download_button(
                            label="📥 Sonuçları Excel Olarak İndir",
                            data=output.getvalue(),
                            file_name=f"urun_analiz_{platform}.xlsx",
                            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        )
    except Exception as e:
        st.error(f"Teknik bir sorun oluştu: {e}")
else:
    st.info("Lütfen sol taraftaki menüye API anahtarınızı girerek başlayın, Efendim patron.")
