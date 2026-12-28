import sys, subprocess, numpy as np, torch, json
from transformers import Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor
from huggingface_hub import hf_hub_download
name = sys.argv[1]
fe = Wav2Vec2FeatureExtractor.from_pretrained(name)
model = Wav2Vec2ForCTC.from_pretrained(name).eval()
vocab = json.load(open(hf_hub_download(name, "vocab.json")))
inv = {v:k for k,v in vocab.items()}
def load(p):
    pcm = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","16000","-f","f32le","-"],check=True,capture_output=True).stdout
    return np.frombuffer(pcm, dtype=np.float32)
for p in sys.argv[2:]:
    a = load(p)
    iv = fe(a, sampling_rate=16000, return_tensors="pt").input_values
    with torch.no_grad():
        ids = torch.argmax(model(iv).logits, dim=-1)[0].tolist()
    out=[]; prev=None
    for i in ids:
        if i!=prev and i!=0:
            out.append(inv.get(i,"?"))
        prev=i
    print(p.split('/')[-1].ljust(22), "=>", " ".join(out))
