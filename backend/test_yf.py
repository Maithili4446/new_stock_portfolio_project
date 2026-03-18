import yfinance as yf
try:
    df = yf.download('BTC-USD', period='1mo', interval='1d')
    print("1mo shape:", df.shape)
    df = yf.download('BTC-USD', period='1m', interval='1d')
    print("1m shape:", df.shape)
except Exception as e:
    print("Error:", e)
