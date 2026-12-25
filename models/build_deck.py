# build_deck.py - Generates an executive 16:9 widescreen PowerPoint presentation
import json
import os
import pptx
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

with open('slides_parsed.json', 'r', encoding='utf-8') as f:
    slides_data = json.load(f)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Color Palette
DARK_BG = RGBColor(11, 19, 43)        # #0B132B
SURFACE_BG = RGBColor(20, 32, 60)     # #14203C
CARD_BG = RGBColor(28, 42, 75)        # #1C2A4B
DELL_BLUE = RGBColor(0, 118, 206)     # #0076CE
LIGHT_BLUE = RGBColor(77, 166, 255)   # #4DA6FF
EMERALD = RGBColor(16, 185, 129)      # #10B981
CRIMSON = RGBColor(239, 68, 68)       # #EF4444
AMBER = RGBColor(245, 158, 11)        # #F59E0B
WHITE = RGBColor(248, 250, 252)       # #F8FAFC
TEXT_MUTED = RGBColor(155, 167, 184)  # #9BA7B8
BORDER_COL = RGBColor(38, 46, 61)     # #262E3D

def set_slide_background(slide, color=DARK_BG):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_header(slide, kicker, title):
    # Kicker
    k_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.7), Inches(0.35))
    tf_k = k_box.text_frame
    tf_k.word_wrap = True
    p_k = tf_k.paragraphs[0]
    p_k.text = kicker.upper()
    p_k.font.size = Pt(11)
    p_k.font.bold = True
    p_k.font.color.rgb = LIGHT_BLUE
    p_k.font.name = 'Arial'

    # Title
    t_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.7), Inches(11.7), Inches(0.65))
    tf_t = t_box.text_frame
    tf_t.word_wrap = True
    p_t = tf_t.paragraphs[0]
    p_t.text = title
    p_t.font.size = Pt(22)
    p_t.font.bold = True
    p_t.font.color.rgb = WHITE
    p_t.font.name = 'Arial'

def add_card(slide, left, top, width, height, bg_color=CARD_BG, border_color=LIGHT_BLUE):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = bg_color
    shape.line.color.rgb = border_color
    shape.line.width = Pt(1)
    return shape

# Generate slides
for idx, s in enumerate(slides_data):
    blank_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(blank_layout)
    set_slide_background(slide, DARK_BG)

    title_raw = s.get('title', '')
    title_clean = title_raw.split('?')[-1].split('—')[-1].strip()
    on_slide = s.get('sections', {}).get('on_slide', [])
    say_lines = s.get('sections', {}).get('say', [])

    # Add presenter notes
    if say_lines:
        notes_slide = slide.notes_slide
        tf_notes = notes_slide.notes_text_frame
        tf_notes.text = "SAY (PRESENTER SCRIPT):\n" + "\n\n".join(say_lines)

    if idx == 0:
        # Title Slide
        set_slide_background(slide, DARK_BG)
        
        # Brand pill
        pill = add_card(slide, Inches(0.8), Inches(1.2), Inches(3.6), Inches(0.4), DELL_BLUE, DELL_BLUE)
        tf_pill = pill.text_frame
        p_pill = tf_pill.paragraphs[0]
        p_pill.text = "DELL TECHNOLOGIES · FY26 SCM"
        p_pill.font.size = Pt(11)
        p_pill.font.bold = True
        p_pill.font.color.rgb = WHITE
        p_pill.alignment = PP_ALIGN.CENTER

        # Main Title
        t_box = slide.shapes.add_textbox(Inches(0.8), Inches(1.8), Inches(11.7), Inches(1.8))
        tf = t_box.text_frame
        tf.word_wrap = True
        p1 = tf.paragraphs[0]
        p1.text = "Two Supply Chains, Two Memory Markets"
        p1.font.size = Pt(36)
        p1.font.bold = True
        p1.font.color.rgb = WHITE
        p1.font.name = 'Arial'

        p2 = tf.add_paragraph()
        p2.text = "Allocation, procurement and network design under the 2026 DRAM shortage"
        p2.font.size = Pt(20)
        p2.font.color.rgb = LIGHT_BLUE
        p2.font.name = 'Arial'

        # Bottom Metadata Card
        meta_card = add_card(slide, Inches(0.8), Inches(4.5), Inches(11.7), Inches(2.2), SURFACE_BG, BORDER_COL)
        tf_m = meta_card.text_frame
        tf_m.word_wrap = True
        
        pm1 = tf_m.paragraphs[0]
        pm1.text = "STUDENT AUTHORS & RESEARCH TEAM"
        pm1.font.size = Pt(11)
        pm1.font.bold = True
        pm1.font.color.rgb = TEXT_MUTED

        pm2 = tf_m.add_paragraph()
        pm2.text = "Sachin Kansal   ·   Harshit Arora   ·   Koushik Gadeshana"
        pm2.font.size = Pt(16)
        pm2.font.bold = True
        pm2.font.color.rgb = WHITE

        pm3 = tf_m.add_paragraph()
        pm3.text = "PGDM (Operations) 2025–27   ·   Institute of Management Technology, Ghaziabad"
        pm3.font.size = Pt(13)
        pm3.font.color.rgb = TEXT_MUTED

        pm4 = tf_m.add_paragraph()
        pm4.text = "Course Faculty: Prof. Dr. Mrinalini Shah   |   Accompanying Model: Dell_SC_Model_v3.xlsx"
        pm4.font.size = Pt(12)
        pm4.font.color.rgb = LIGHT_BLUE

    else:
        # Content Slide
        kicker_map = {
            1: "Context: Dell FY26 Financial Reality",
            2: "The Core Insight: Market Segregation",
            3: "Methodology & Decision Hierarchy",
            4: "Server Side: Constrained Resource Allocation",
            5: "Client Side: Price Elasticity Calibration",
            6: "Client Side: Tier Viability & Breakeven",
            7: "Procurement Policy: Forward-Buying",
            8: "Inventory Policy: Regional Risk Pooling",
            9: "Network Economics: Memory & Tariffs",
            10: "Mixed-Integer Network Optimization",
            11: "Geographic Cartography & Validation",
            12: "Geopolitical Sensitivity & Policy Margin",
            13: "Methodological Integrity & Error Corrections",
            14: "Strategic C-Suite Action Plays",
            15: "Limitations & Data Provenance"
        }
        kicker = kicker_map.get(idx, f"Module {idx}")
        add_header(slide, kicker, title_clean)

        # Distribute content into 2 primary columns
        col1_w = Inches(5.6)
        col2_w = Inches(5.8)
        top_pos = Inches(1.6)
        h_pos = Inches(5.2)

        # Card 1: Key Findings / Points on slide
        card1 = add_card(slide, Inches(0.8), top_pos, col1_w, h_pos, SURFACE_BG, BORDER_COL)
        tf1 = card1.text_frame
        tf1.word_wrap = True
        p_c1_t = tf1.paragraphs[0]
        p_c1_t.text = "CORE EMPIRICAL & ANALYTICAL PROPOSITIONS"
        p_c1_t.font.size = Pt(11)
        p_c1_t.font.bold = True
        p_c1_t.font.color.rgb = LIGHT_BLUE

        for line in on_slide:
            p_pt = tf1.add_paragraph()
            p_pt.text = "• " + line
            p_pt.font.size = Pt(13)
            p_pt.font.color.rgb = WHITE
            p_pt.space_after = Pt(8)

        # Card 2: Executive Takeaway & Quantitative Proof
        card2 = add_card(slide, Inches(6.7), top_pos, col2_w, h_pos, CARD_BG, DELL_BLUE)
        tf2 = card2.text_frame
        tf2.word_wrap = True
        p_c2_t = tf2.paragraphs[0]
        p_c2_t.text = "EXECUTIVE TAKEAWAY & RIGOR SUMMARY"
        p_c2_t.font.size = Pt(11)
        p_c2_t.font.bold = True
        p_c2_t.font.color.rgb = EMERALD

        if idx == 1:
            # FY26 Breakdown
            p = tf2.add_paragraph()
            p.text = "Financial Divergence (FY26 Reported):"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            
            p = tf2.add_paragraph()
            p.text = "• Total Revenue: $113.5B (+19% YoY)\n• ISG Revenue: $60.8B (+40%) · Margin 11.7%\n• AI Server Revenue: $24.7B shipped (+166% YoY)\n• AI Server Bookings: >$64B · Backlog: $43B\n• CSG (PC) Revenue: $51.0B (+5%) · Operating margin fell to 5.6%\n• Gross Margin compressed by 220 bps (20.0% vs 22.2%)"
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED
            
            p = tf2.add_paragraph()
            p.text = "\nCore Takeaway: ISG grew 40% while PC profit collapsed. Growth and profitability moved in opposite directions due to memory mechanics."
            p.font.size = Pt(13); p.font.bold = True; p.font.color.rgb = AMBER

        elif idx == 2:
            # Two markets
            p = tf2.add_paragraph()
            p.text = "Why Single-Pool Memory Models Fail:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            
            p = tf2.add_paragraph()
            p.text = "• AI/ISG: Uses Server RDIMM (2,048 GB/unit). Value density ~$151,000. Rationed by physical quantity (bit supply +15–20% YoY).\n\n• PC/CSG: Uses Client DDR5 (16–32 GB/unit). Value density ~$700–1,300. Constrained by price and margin erosion, NOT quantity.\n\n• Central Discovery: Splitting memory changes who gets hurt. AI doesn't starve PCs—it starves traditional enterprise servers, while cheap PCs get priced out!"
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

        elif idx == 4:
            # Headroom
            p = tf2.add_paragraph()
            p.text = "The 84.6% Allocation Cliff:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "• Dell RDIMM Run-Rate: 291.3M GB/quarter\n• Available Next-Year Pool: 342.2M GB (+17.5%)\n• Enterprise Franchise Need: 231.0M GB (100% fill)\n• Memory Left for AI: 111.2M GB (supports 54,293 units)\n• Implied AI Growth from Backlog: +72.0%\n• Headroom: Exactly 12.6 percentage points\n• Shadow Price of RDIMM: $0.00 today; spikes to $7.31/GB if AI growth breaches 84.6%!"
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

        elif idx == 5:
            # PC Calibration
            p = tf2.add_paragraph()
            p.text = "The Over-Determined Calibration Test:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "A single cost shock ($3.38 → $12.25/GB) passed through an elasticity ladder reproduces 3 sourced targets:\n\n1. Sub-$500 PC Volume: -18.81% (Sourced -18.7%)\n2. Dell Total PC Volume: -5.40% (Sourced -5.0%)\n3. Consumer vs Commercial Drop: 2.01× (Sourced 2.0×)\n\nMethod Note: The 2.01× ratio is independent of fitted pass-through; it emerges strictly from the product BOM structure!"
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

        elif idx == 6:
            # PC Breakeven
            p = tf2.add_paragraph()
            p.text = "DDR5 Breakeven Cliff by Tier:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "• Commercial Tier (32GB):\n  Contrib $175.04 · Breakeven $34.13/GB (+179% room)\n\n• Mainstream Tier (16GB):\n  Contrib $71.52 · Breakeven $30.13/GB (+146% room)\n\n• Entry Sub-$500 Tier (16GB):\n  Contrib $23.52 · Breakeven $18.13/GB (+48% room)\n\nConclusion: Budget PCs face margin extinction within one more quarterly hike cycle!"
            p.font.size = Pt(13); p.font.color.rgb = CRIMSON

        elif idx == 7:
            # Forward-buy
            p = tf2.add_paragraph()
            p.text = "The Forward-Buy Rule:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "• Formula: g* = (i·C + s) / (4·C)\n• Cost of capital i = 12%, Storage s = $8/yr\n• Breakeven Quarterly Rise g* = 3.13%\n• Forecast Q3 Rise (TrendForce): 13–18% (mid 15.5%)\n• Clearance Multiple: 4.96× over hurdle\n• Actual Q1 Rise was 95.5% (30× hurdle!)\n\nRecommendation: Aggressive forward-procurement of server RDIMM kits clears the financial bar by 5×."
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

        elif idx == 10 or idx == 11 or idx == 12:
            # Network MILP
            p = tf2.add_paragraph()
            p.text = "MILP Network Optimization (16 Sites):"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "• Solver opens 3 sites: Juarez (MX), Franklin (US), Vinh Phuc (VN)\n• Total landed cost: $259.7M/quarter\n• 0 of 4 Chinese sites open under current ~30% tariff\n• Mexico Juarez is binding with shadow price of $10,900/unit!\n\nPolicy Margin: China re-enters only below 20.3% tariff. With current truce rate at ~30%, the margin of safety is exactly 9.7 points!"
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

        else:
            # Default summary from on_slide
            p = tf2.add_paragraph()
            p.text = "Model Defense & Analytical Synthesis:"
            p.font.size = Pt(14); p.font.bold = True; p.font.color.rgb = WHITE
            p = tf2.add_paragraph()
            p.text = "\n".join([f"• {line}" for line in on_slide[:4]])
            p.font.size = Pt(13); p.font.color.rgb = TEXT_MUTED

prs.save('Dell_SCM_Executive_Presentation.pptx')
print("Successfully generated Dell_SCM_Executive_Presentation.pptx with 16 widescreen slides!")
