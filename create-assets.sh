#!/bin/bash

# Script to create placeholder PNG images from SVG
# This creates simple colored PNG files that Expo can use

cd "$(dirname "$0")"

echo "Creating placeholder images for Expo..."

# Create icon.png (1024x1024)
convert -size 1024x1024 xc:none \
  -fill "rgb(102,126,234)" \
  -draw "roundrectangle 0,0,1024,1024,180,180" \
  -gravity center \
  -pointsize 400 \
  -fill white \
  -font Arial-Bold \
  -annotate +0+50 "LC" \
  assets/icon.png 2>/dev/null

# If convert (ImageMagick) is not available, create with a simple approach
if [ ! -f assets/icon.png ]; then
  echo "ImageMagick not found, creating simple PNG files..."
  
  # Create a simple colored PNG using Python if available
  python3 << 'EOF'
try:
    from PIL import Image, ImageDraw, ImageFont
    import os
    
    # Create icon
    icon = Image.new('RGB', (1024, 1024), color='#667eea')
    draw = ImageDraw.Draw(icon)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 400)
    except:
        font = ImageFont.load_default()
    
    # Draw text
    text = "LC"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    position = ((1024 - text_width) / 2, (1024 - text_height) / 2 - 50)
    draw.text(position, text, fill='white', font=font)
    icon.save('assets/icon.png')
    
    # Create adaptive icon
    adaptive = icon.copy()
    adaptive.save('assets/adaptive-icon.png')
    
    # Create splash
    splash = Image.new('RGB', (1242, 2688), color='#667eea')
    draw2 = ImageDraw.Draw(splash)
    try:
        font2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 180)
        font3 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
    except:
        font2 = font
        font3 = font
    
    bbox2 = draw2.textbbox((0, 0), "LC", font=font2)
    text_width2 = bbox2[2] - bbox2[0]
    position2 = ((1242 - text_width2) / 2, 1100)
    draw2.text(position2, "LC", fill='white', font=font2)
    
    bbox3 = draw2.textbbox((0, 0), "Link Creator", font=font3)
    text_width3 = bbox3[2] - bbox3[0]
    position3 = ((1242 - text_width3) / 2, 1500)
    draw2.text(position3, "Link Creator", fill='white', font=font3)
    
    splash.save('assets/splash.png')
    
    # Create favicon
    favicon = Image.new('RGB', (48, 48), color='#667eea')
    draw3 = ImageDraw.Draw(favicon)
    try:
        font4 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
    except:
        font4 = font
    draw3.text((14, 10), "L", fill='white', font=font4)
    favicon.save('assets/favicon.png')
    
    print("✅ Images created successfully using PIL!")
except ImportError:
    print("⚠️  PIL not available. Using fallback method...")
    import subprocess
    
    # Fallback: create simple solid color images
    for name, size in [('icon', '1024x1024'), ('adaptive-icon', '1024x1024'), 
                        ('splash', '1242x2688'), ('favicon', '48x48')]:
        try:
            subprocess.run(['convert', '-size', size, 'xc:#667eea', f'assets/{name}.png'], check=True)
            print(f"Created {name}.png")
        except:
            pass
EOF

fi

# Check if images were created
if [ -f assets/icon.png ]; then
  echo "✅ icon.png created"
else
  echo "⚠️  Could not create icon.png - you'll need to add it manually"
fi

if [ -f assets/splash.png ]; then
  echo "✅ splash.png created"
else
  echo "⚠️  Could not create splash.png - you'll need to add it manually"
fi

echo ""
echo "Note: If images were not created, you can:"
echo "1. Install ImageMagick: sudo apt install imagemagick"
echo "2. Or install Pillow: pip3 install pillow"
echo "3. Or manually create PNG images in the assets folder"
echo ""
echo "For now, SVG placeholders are available and will work in development."
