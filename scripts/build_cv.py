"""Fallback PDF composition when a browser cannot run; preserves original artwork and links."""
from pathlib import Path
import fitz
root=Path(__file__).resolve().parents[1]
base=fitz.open(root/'cv/StefanoBerti_CV_base.pdf')
out=fitz.open(); page=out.new_page(width=595.28,height=841.89)
scale=0.86; rect=fitz.Rect(0,0,base[0].rect.width*scale,base[0].rect.height*scale)
page.show_pdf_page(rect,base,0)
for link in base[0].get_links():
 if link.get('uri'): page.insert_link({'kind':fitz.LINK_URI,'from':link['from']*fitz.Matrix(scale,scale),'uri':link['uri']})
page.draw_line((37,733),(558,733),color=(.87,.88,.90))
page.insert_text((37,750),'PUBLIC DEMOS & MEDIA',fontsize=10,color=(.18,.36,1))
lines=[('~60 demos and visits supported at IIT, 2022-2026; 5 TV/video appearances.',None),('RAI SkillZ: interviewed on ergoCub & HRI; Rete 4 Freedom action-recognition demo.','https://steb6.github.io/#demos-media'),('Gabriele Vagnato; TGR Liguria (15 Dec 2026); Festival del Lavoro.','https://www.youtube.com/watch?v=dn18EoGrtLM&t=593s'),('Live: ICRA 2023, Science Festival 2024, Regions Festival 2026, IIT Open Days.',None),('Designed and prepared the ergoCub demo for Pavia Innovation Week 2026.',None),('Visitors: Elly Schlein, Alessio Butti, US Consul General, DeepMind, NVIDIA.',None),('Selected demos, institutional visits and video timestamps: steb6.github.io/#demos-media','https://steb6.github.io/#demos-media')]
for i,(text,url) in enumerate(lines):
 y=765+i*9;page.insert_text((37,y),text,fontsize=8)
 if url:page.insert_link({'kind':fitz.LINK_URI,'from':fitz.Rect(37,y-8,558,y+2),'uri':url})
out.save(root/'assets/cv/StefanoBerti_CV.pdf',garbage=4,deflate=True)
