/**
 * Student Character Animator
 * Handles walk-in, celebration, and other character animations
 */

class StudentCharacterAnimator {
    constructor() {
        this.characterContainer = document.querySelector('.student-character-container');
        this.character = document.querySelector('.student-character');
        
        this.init();
    }

    init() {
        // Character walks in automatically on page load (handled by CSS animation)
        console.log('Student character initialized with walk-in animation');
        
        // Add hover effects
        if (this.character) {
            this.character.addEventListener('mouseenter', () => this.handleHover());
            this.character.addEventListener('mouseleave', () => this.handleHoverOut());
        }
    }

    celebrateSuccess() {
        if (!this.characterContainer) return;
        
        // Stop the walk animation and add celebration
        this.characterContainer.style.animation = 'none';
        
        // Create celebration keyframes
        const celebrationStyle = document.createElement('style');
        celebrationStyle.textContent = `
            @keyframes studentCelebrate {
                0% {
                    transform: translateX(0) translateY(0) rotate(0deg);
                }
                15% {
                    transform: translateX(0) translateY(-30px) rotate(-8deg);
                }
                30% {
                    transform: translateX(0) translateY(0) rotate(0deg);
                }
                45% {
                    transform: translateX(0) translateY(-30px) rotate(8deg);
                }
                60% {
                    transform: translateX(0) translateY(0) rotate(0deg);
                }
                75% {
                    transform: translateX(0) translateY(-25px) rotate(-5deg);
                }
                100% {
                    transform: translateX(0) translateY(0) rotate(0deg);
                }
            }
        `;
        document.head.appendChild(celebrationStyle);
        
        // Apply celebration animation (repeat 2 times)
        this.characterContainer.style.animation = 'studentCelebrate 1s ease-in-out 2';
        
        console.log('Student character celebrating successful login!');
    }

    showFailure() {
        if (!this.characterContainer) return;
        
        // Remove walk animation and add shake
        this.characterContainer.style.animation = 'none';
        
        const shakeStyle = document.createElement('style');
        shakeStyle.textContent = `
            @keyframes studentShake {
                0%, 100% { transform: translateX(0); }
                10% { transform: translateX(-12px); }
                20% { transform: translateX(12px); }
                30% { transform: translateX(-12px); }
                40% { transform: translateX(12px); }
                50% { transform: translateX(0); }
            }
        `;
        document.head.appendChild(shakeStyle);
        
        this.characterContainer.style.animation = 'studentShake 0.6s ease-in-out';
        
        console.log('Login failed - character shake animation');
    }

    handleHover() {
        if (!this.character) return;
        
        // Add hover glow effect
        this.character.style.transition = 'filter 0.3s ease';
        this.character.style.filter = 'drop-shadow(0 0 20px rgba(212, 175, 55, 0.8)) drop-shadow(0 0 40px rgba(212, 175, 55, 0.4))';
    }

    handleHoverOut() {
        if (!this.character) return;
        
        // Remove hover glow
        this.character.style.filter = 'drop-shadow(0 0 0px rgba(212, 175, 55, 0))';
    }
}

// Initialize and make globally accessible
let characterAnimator;
document.addEventListener('DOMContentLoaded', () => {
    characterAnimator = new StudentCharacterAnimator();
    window.characterAnimator = characterAnimator;
});
