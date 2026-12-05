# 文集の原稿ひな形（Word）を作る：B5横・縦書き23字×28行・UDデジタル教科書体・1人1ページ
#  使い方: python3 make_template.py 人数 出力先フォルダ
import sys, zipfile, os
from xml.sax.saxutils import escape

N = int(sys.argv[1]); OUT = sys.argv[2]
FONT = "UD デジタル 教科書体 N-R"
TW = 1440 / 25.4                     # 1mmあたりのtwip
PGW, PGH = round(257 * TW), round(182 * TW)   # B5横

def build(kind):
    if kind == "bunshu":   # 文集用：真ん中に20.8×14.8cm、点線（切り取り線）
        ml = mr = round((257 - 208) / 2 * TW); mt = mb = round((182 - 148) / 2 * TW)
        sz = 29          # 14.5pt
        border = True; name = "文集用"
    else:                  # 保護者確認用：余白狭い1.27cm、点線なし
        ml = mr = mt = mb = 720
        sz = 31          # 15.5pt
        border = False; name = "保護者確認用"
    tw = PGW - ml - mr; th_pt = (PGH - mt - mb) / 20
    line_pitch = int(tw / 28)                       # 28行
    char_pitch = int(th_pt / 23 * 20) / 20          # 23字（少しだけ小さめにして必ず23字入るように）
    if th_pt / char_pitch < 23.02: char_pitch -= 0.05
    char_space = round((char_pitch - sz / 2) * 4096)

    rpr = f'<w:rFonts w:ascii="{FONT}" w:eastAsia="{FONT}" w:hAnsi="{FONT}" w:cs="{FONT}"/><w:sz w:val="{sz}"/><w:szCs w:val="{sz}"/><w:lang w:eastAsia="ja-JP"/>'
    styles = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr>{rpr}</w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:snapToGrid/><w:spacing w:before="0" w:after="0"/><w:kinsoku/><w:overflowPunct w:val="0"/><w:autoSpaceDE w:val="0"/><w:autoSpaceDN w:val="0"/><w:adjustRightInd w:val="0"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:latentStyles w:defLockedState="1" w:defUIPriority="99" w:defSemiHidden="0" w:defUnhideWhenUsed="0" w:defQFormat="0" w:count="0"/>
<w:style w:type="paragraph" w:default="1" w:styleId="a"><w:name w:val="Normal"/><w:qFormat/>
<w:pPr><w:spacing w:before="0" w:after="0" w:line="{line_pitch}" w:lineRule="exact"/><w:ind w:firstLineChars="100" w:firstLine="{sz*10}"/></w:pPr><w:rPr>{rpr}</w:rPr></w:style>
<w:style w:type="paragraph" w:customStyle="1" w:styleId="title"><w:name w:val="題名"/><w:basedOn w:val="a"/><w:next w:val="namae"/><w:qFormat/>
<w:pPr><w:pageBreakBefore/><w:ind w:firstLineChars="300" w:firstLine="{sz*30}"/></w:pPr></w:style>
<w:style w:type="paragraph" w:customStyle="1" w:styleId="namae"><w:name w:val="名前"/><w:basedOn w:val="a"/><w:next w:val="a"/><w:qFormat/>
<w:pPr><w:jc w:val="right"/><w:ind w:rightChars="100" w:right="{sz*10}" w:firstLineChars="0" w:firstLine="0"/></w:pPr></w:style>
<w:style w:type="character" w:default="1" w:styleId="a0"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style>
</w:styles>'''

    def p(style, text):
        st = f'<w:pPr><w:pStyle w:val="{style}"/></w:pPr>' if style else ''
        return f'<w:p>{st}<w:r><w:t xml:space="preserve">{escape(text)}</w:t></w:r></w:p>'
    body = []
    for i in range(1, N + 1):
        body.append(p("title", f"{i}番の題名"))
        body.append(p("namae", f"{i}番の名前"))
        body.append(p(None, f"{i}番の本文をここに貼り付け"))
    bd = ''
    if border:
        b = '<w:{0} w:val="dashed" w:sz="4" w:space="0" w:color="A9AFB5"/>'
        bd = '<w:pgBorders w:offsetFrom="text">' + ''.join(b.format(s) for s in ("top", "left", "bottom", "right")) + '</w:pgBorders>'
    sect = (f'<w:sectPr><w:pgSz w:w="{PGW}" w:h="{PGH}" w:orient="landscape" w:code="13"/>'
            f'<w:pgMar w:top="{mt}" w:right="{mr}" w:bottom="{mb}" w:left="{ml}" w:header="0" w:footer="0" w:gutter="0"/>'
            f'{bd}<w:cols w:space="425"/><w:textDirection w:val="tbRl"/>'
            f'<w:docGrid w:type="linesAndChars" w:linePitch="{line_pitch}" w:charSpace="{char_space}"/></w:sectPr>')
    doc = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
           + ''.join(body) + sect + '</w:body></w:document>')
    # 書式の制限（字体や文字の大きさを勝手に変えられないようにする。パスワードなし）
    settings = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                '<w:documentProtection w:formatting="1" w:enforcement="1"/>'
                '<w:defaultTabStop w:val="840"/><w:characterSpacingControl w:val="doNotCompress"/>'
                '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>'
                '</w:settings>')
    ct = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
          '<Default Extension="xml" ContentType="application/xml"/>'
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
          '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
          '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
          '</Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    drels = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
             '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
             '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
             '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/></Relationships>')
    path = os.path.join(OUT, f"文集原稿_{name}_{N}人分.docx")
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", ct); z.writestr("_rels/.rels", rels)
        z.writestr("word/document.xml", doc); z.writestr("word/styles.xml", styles)
        z.writestr("word/settings.xml", settings); z.writestr("word/_rels/document.xml.rels", drels)
    print(path, "lines/page:", round(tw / line_pitch, 2), "chars/line:", round(th_pt / char_pitch, 2), "pitch pt:", char_pitch)

build("bunshu"); build("parent")
