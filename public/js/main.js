
// Main JavaScript file for Retro Game Shop

document.addEventListener('DOMContentLoaded', function() {
    // Add retro sound effects (optional)
    const playBeep = () => {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gainNode = audio.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audio.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'square';
        
        gainNode.gain.setValueAtTime(0.3, audio.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audio.currentTime + 0.1);
        
        oscillator.start(audio.currentTime);
        oscillator.stop(audio.currentTime + 0.1);
    };
    
    // Add click sound to buttons
    const buttons = document.querySelectorAll('button, .btn-buy, .btn-submit, .btn-checkout');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            try {
                playBeep();
            } catch (e) {
                // Ignore audio errors
            }
        });
    });
    
    // Add hover effects
    const cards = document.querySelectorAll('.product-card, .feature-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Animated typing effect for hero title
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        heroTitle.textContent = '';
        
        let i = 0;
        const typeWriter = () => {
            if (i < originalText.length) {
                heroTitle.textContent += originalText.charAt(i);
                i++;
                setTimeout(typeWriter, 100);
            }
        };
        
        setTimeout(typeWriter, 500);
    }
    
    // Add particle effect background
    const createParticle = () => {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '4px';
        particle.style.height = '4px';
        particle.style.backgroundColor = '#00ff41';
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '1';
        particle.style.left = Math.random() * window.innerWidth + 'px';
        particle.style.top = '-5px';
        particle.style.boxShadow = '0 0 6px #00ff41';
        
        document.body.appendChild(particle);
        
        const fall = () => {
            const top = parseInt(particle.style.top);
            if (top < window.innerHeight) {
                particle.style.top = (top + 2) + 'px';
                requestAnimationFrame(fall);
            } else {
                particle.remove();
            }
        };
        
        requestAnimationFrame(fall);
    };
    
    // Create particles periodically
    setInterval(createParticle, 2000);
    
    // Form validation with retro styling
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const inputs = form.querySelectorAll('input[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    input.style.borderColor = '#ff0080';
                    input.style.boxShadow = '0 0 15px rgba(255, 0, 128, 0.5)';
                    isValid = false;
                    
                    setTimeout(() => {
                        input.style.borderColor = '#00ffff';
                        input.style.boxShadow = 'none';
                    }, 3000);
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showMessage('Please fill in all required fields!', 'error');
            }
        });
    });
    
    // Show notification messages
    window.showMessage = (message, type = 'success') => {
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '1rem 2rem';
        notification.style.borderRadius = '5px';
        notification.style.fontSize = '0.8rem';
        notification.style.fontFamily = 'Press Start 2P, cursive';
        notification.style.zIndex = '9999';
        notification.style.maxWidth = '300px';
        notification.textContent = message;
        
        if (type === 'success') {
            notification.style.background = 'rgba(0, 255, 65, 0.9)';
            notification.style.color = 'black';
            notification.style.border = '2px solid #00ff41';
        } else {
            notification.style.background = 'rgba(255, 0, 128, 0.9)';
            notification.style.color = 'white';
            notification.style.border = '2px solid #ff0080';
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    };
    
    // Add glow effect to random elements
    const addRandomGlow = () => {
        const elements = document.querySelectorAll('.product-card, .feature-card, .btn-buy');
        const randomElement = elements[Math.floor(Math.random() * elements.length)];
        
        if (randomElement) {
            randomElement.style.boxShadow = '0 0 30px #ff0080';
            setTimeout(() => {
                randomElement.style.boxShadow = '';
            }, 2000);
        }
    };
    
    setInterval(addRandomGlow, 5000);
    
    // Console Easter Egg
    console.log(`
    ████████╗██╗███╗   ███╗███████╗     ██████╗  █████╗ ███╗   ███╗███████╗
    ╚══██╔══╝██║████╗ ████║██╔════╝    ██╔════╝ ██╔══██╗████╗ ████║██╔════╝
       ██║   ██║██╔████╔██║█████╗      ██║  ███╗███████║██╔████╔██║█████╗  
       ██║   ██║██║╚██╔╝██║██╔══╝      ██║   ██║██╔══██║██║╚██╔╝██║██╔══╝  
       ██║   ██║██║ ╚═╝ ██║███████╗    ╚██████╔╝██║  ██║██║ ╚═╝ ██║███████╗
       ╚═╝   ╚═╝╚═╝     ╚═╝╚══════╝     ╚═════╝ ╚═╝  ╚═╝╚═╝     ╚═╝╚══════╝
                                                                            
    🎮 Welcome to Retro Game Shop! 🎮
    Built with ❤️ for gamers by gamers
    `);
});

// Konami Code Easter Egg
let konamiCode = '';
const konamiSequence = 'ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightKeyBKeyA';

document.addEventListener('keydown', function(e) {
    konamiCode += e.code;
    
    if (konamiCode.length > konamiSequence.length) {
        konamiCode = konamiCode.slice(-konamiSequence.length);
    }
    
    if (konamiCode === konamiSequence) {
        // Activate special effect
        document.body.style.filter = 'hue-rotate(180deg)';
        showMessage('🎮 KONAMI CODE ACTIVATED! 🎮', 'success');
        
        setTimeout(() => {
            document.body.style.filter = '';
        }, 5000);
        
        konamiCode = '';
    }
});
