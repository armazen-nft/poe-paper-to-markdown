from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import sys
font = sys.argv[1] if len(sys.argv)>1 else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
pdfmetrics.registerFont(TTFont('DejaVu',font))
c=Canvas('fixture.pdf'); c.setFont('DejaVu',12)
for i,line in enumerate(['Synthetic intake fixture','r = −2x + 1 (1)','If x > 0, the claim applies.','If x ≤ 0, the claim does not apply.','See [1].','Reference [1]: Fictitious Example, 2026.']):
 c.drawString(50,750-i*24,line)
c.drawCentredString(300,50,'7');c.save()
