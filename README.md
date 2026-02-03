# 3D Card Carousel

A visually stunning 3D card carousel built with HTML, CSS, and JavaScript. This project creates an interactive carousel with smooth 3D transformations and animations.

## Features

- **3D Perspective**: Cards rotate in 3D space with realistic depth and positioning
- **Smooth Animations**: Fluid transitions between cards with CSS transforms
- **Responsive Design**: Works seamlessly across different screen sizes
- **Interactive Navigation**: Navigate through cards using buttons or keyboard controls
- **Auto-rotation**: Optional automatic carousel rotation
- **Touch Support**: Swipe gestures for mobile devices

## Demo

Visit the live demo: [https://sandeepkumarmamloda.github.io/3d-card-carousel/](https://sandeepkumarmamloda.github.io/3d-card-carousel/)

## Technologies Used

- HTML5
- CSS3 (3D Transforms, Animations)
- JavaScript (ES6+)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/sandeepkumarmamloda/3d-card-carousel.git
```

2. Navigate to the project directory:
```bash
cd 3d-card-carousel
```

3. Open `index.html` in your browser or use a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server
```

## Usage

Simply open the `index.html` file in a modern web browser. The carousel will initialize automatically.

### Controls

- **Next/Previous Buttons**: Click to navigate through cards
- **Keyboard**: Use arrow keys to move between cards
- **Touch**: Swipe left or right on mobile devices

## Project Structure

```
3d-card-carousel/
├── index.html          # Main HTML file
├── style.css           # Stylesheet with 3D effects
├── script.js           # JavaScript for carousel logic
├── images/             # Image assets
│   └── japanese-night-scene.jpg
└── README.md           # Project documentation
```

## Customization

### Adding Cards

Edit the HTML to add more cards:

```html
<div class="card">
  <img src="your-image.jpg" alt="Description">
</div>
```

### Adjusting 3D Effects

Modify the CSS variables in `style.css`:

```css
:root {
  --card-width: 300px;
  --card-height: 400px;
  --rotation-angle: 45deg;
  --perspective: 1000px;
}
```

### Changing Animation Speed

Update the transition duration in `style.css`:

```css
.card {
  transition: transform 0.5s ease;
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

**Sandeep Kumar Mamloda**

- GitHub: [@sandeepkumarmamloda](https://github.com/sandeepkumarmamloda)

## Acknowledgments

- Inspired by modern web design trends
- Thanks to the open-source community for continuous inspiration

## Screenshots

![3D Card Carousel](japanese-night-scene.jpg)

---

⭐ If you found this project helpful, please give it a star!
