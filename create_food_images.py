import os

# Create all menu item images as SVG
images = {
    "egg_fried_rice": {"base": "#fff3cd", "main": "#ffc107", "accent": "#fd7e14"},
    "veg_fried_rice": {"base": "#d4edda", "main": "#28a745", "accent": "#20c997"},
    "chicken_777": {"base": "#d4a574", "main": "#dc3545", "accent": "#fd7e14"},
    "chicken_maharani": {"base": "#d4a574", "main": "#6f42c1", "accent": "#e83e8c"},
    "chicken_mongolian": {"base": "#d4a574", "main": "#fd7e14", "accent": "#ffc107"},
    "chicken_65": {"base": "#d4a574", "main": "#dc3545", "accent": "#28a745"},
    "chicken_chilli": {"base": "#d4a574", "main": "#dc3545", "accent": "#28a745"},
    "chicken_japan": {"base": "#d4a574", "main": "#6610f2", "accent": "#fd7e14"},
    "mutton_sukka": {"base": "#8b4513", "main": "#654321", "accent": "#28a745"},
    "mutton_varuval": {"base": "#8b4513", "main": "#654321", "accent": "#dc3545"},
    "kola_urundai": {"base": "#8b4513", "main": "#654321", "accent": "#28a745"},
    "tandoori_chicken": {"base": "#dc3545", "main": "#fd7e14", "accent": "#ffc107"},
    "chicken_tikka": {"base": "#dc3545", "main": "#fd7e14", "accent": "#28a745"},
    "butter_naan": {"base": "#f8f9fa", "main": "#ffc107", "accent": "#fd7e14"},
    "garlic_naan": {"base": "#f8f9fa", "main": "#ffc107", "accent": "#28a745"},
    "tandoori_roti": {"base": "#deb887", "main": "#cd853f", "accent": "#8b4513"},
    "wheat_parotta": {"base": "#deb887", "main": "#cd853f", "accent": "#ffc107"},
}

svg_template = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <radialGradient id="plateGrad" cx="50%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#f8f9fa"/>
      <stop offset="100%" stop-color="#e9ecef"/>
    </radialGradient>
    <radialGradient id="foodGrad" cx="50%" cy="40%" r="50%">
      <stop offset="0%" stop-color="{base}"/>
      <stop offset="100%" stop-color="{main}"/>
    </radialGradient>
  </defs>
  
  <!-- Plate -->
  <ellipse cx="100" cy="160" rx="85" ry="35" fill="url(#plateGrad)" stroke="#dee2e6" stroke-width="2"/>
  
  <!-- Food base -->
  <ellipse cx="100" cy="140" rx="70" ry="25" fill="url(#foodGrad)"/>
  
  <!-- Food details -->
  <ellipse cx="85" cy="115" rx="12" ry="8" fill="{main}"/>
  <ellipse cx="115" cy="120" rx="10" ry="6" fill="{main}"/>
  <ellipse cx="100" cy="108" rx="8" ry="5" fill="{main}"/>
  
  <!-- Garnish -->
  <circle cx="75" cy="125" r="2" fill="{accent}"/>
  <circle cx="125" cy="118" r="1.5" fill="{accent}"/>
  <circle cx="95" cy="122" r="1" fill="{accent}"/>
  <circle cx="105" cy="115" r="1.5" fill="{accent}"/>
  
  <!-- Steam -->
  <path d="M60 80 Q62 70 60 60 Q58 70 60 80" fill="#adb5bd" opacity="0.6"/>
  <path d="M140 85 Q142 75 140 65 Q138 75 140 85" fill="#adb5bd" opacity="0.6"/>
  <path d="M100 75 Q102 65 100 55 Q98 65 100 75" fill="#adb5bd" opacity="0.6"/>
</svg>'''

for name, colors in images.items():
    svg_content = svg_template.format(**colors)
    with open(f'static/images/{name}.svg', 'w') as f:
        f.write(svg_content)
    print(f"Created {name}.svg")

print("All food images created successfully!")
