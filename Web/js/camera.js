/**
 * Camera and Photo Capture Handler
 * Manages webcam access, photo capture, and preview
 */

class CameraHandler {
    constructor() {
        this.cameraBtn = document.getElementById('cameraBtn');
        this.photoSection = document.getElementById('photoSection');
        this.retakeBtn = document.getElementById('retakeBtn');
        this.video = document.getElementById('camera');
        this.canvas = document.getElementById('photoCanvas');
        this.capturedPhoto = document.getElementById('capturedPhoto');
        
        this.stream = null;
        this.isCameraActive = false;
        this.photoData = null;
        
        this.init();
    }

    init() {
        this.cameraBtn.addEventListener('click', () => this.toggleCamera());
        this.retakeBtn.addEventListener('click', () => this.retakePhoto());
    }

    async toggleCamera() {
        if (this.isCameraActive) {
            await this.capturePhoto();
        } else {
            await this.startCamera();
        }
    }

    async startCamera() {
        try {
            // Request camera access
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });

            // Display camera feed
            this.video.srcObject = this.stream;
            this.video.style.display = 'block';
            this.capturedPhoto.style.display = 'none';
            
            // Show photo section
            this.photoSection.style.display = 'block';
            this.retakeBtn.style.display = 'none';
            
            // Update button text
            this.cameraBtn.innerHTML = '<span class="btn-icon">📸</span><span class="btn-text">Take Photo</span>';
            
            // Add active state
            this.photoSection.classList.add('camera-active');
            
            this.isCameraActive = true;
            
            // Play camera sound effect
            this.playCameraSound();
            
            console.log('Camera started successfully');
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Unable to access camera. Please check permissions.');
            this.showPermissionError();
        }
    }

    async capturePhoto() {
        try {
            // Set canvas dimensions to match video
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;

            // Draw current video frame to canvas
            const context = this.canvas.getContext('2d');
            context.drawImage(this.video, 0, 0);

            // Store photo data
            this.photoData = this.canvas.toDataURL('image/jpeg', 0.95);

            // Play camera flash animation
            this.playFlashAnimation();

            // Show captured photo
            this.capturedPhoto.src = this.photoData;
            this.video.style.display = 'none';
            this.canvas.style.display = 'none';
            this.capturedPhoto.style.display = 'block';

            // Update button
            this.cameraBtn.innerHTML = '<span class="btn-icon">🔄</span><span class="btn-text">Use This Photo</span>';
            this.retakeBtn.style.display = 'block';
            this.retakeBtn.innerHTML = '<span class="btn-text">Retake Photo</span>';

            // Stop camera stream
            await this.stopCamera();

            // Play shutter sound
            this.playShutterSound();

            console.log('Photo captured successfully');
        } catch (error) {
            console.error('Error capturing photo:', error);
            alert('Error capturing photo. Please try again.');
        }
    }

    async stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
            this.isCameraActive = false;
        }
    }

    async retakePhoto() {
        // Reset state
        this.capturedPhoto.style.display = 'none';
        this.video.style.display = 'block';
        this.cameraBtn.innerHTML = '<span class="btn-icon">📸</span><span class="btn-text">Take Photo</span>';
        this.retakeBtn.style.display = 'none';

        // Restart camera
        if (!this.isCameraActive) {
            await this.startCamera();
        }
    }

    playFlashAnimation() {
        // Create flash overlay
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            animation: photoFlash 0.5s ease-in-out;
            pointer-events: none;
            z-index: 1000;
        `;

        document.body.appendChild(flash);

        // Remove flash after animation
        setTimeout(() => {
            flash.remove();
        }, 500);
    }

    playShutterSound() {
        // Create audio context for shutter sound
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioContext.currentTime;

            // Create oscillator for shutter sound effect
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();

            osc.connect(gain);
            gain.connect(audioContext.destination);

            // Shutter sound parameters
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);

            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

            osc.start(now);
            osc.stop(now + 0.1);
        } catch (error) {
            console.log('Audio not available, skipping shutter sound');
        }
    }

    playCameraSound() {
        // Optional: Add camera startup beep
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioContext.currentTime;

            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();

            osc.connect(gain);
            gain.connect(audioContext.destination);

            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0, now + 0.05);

            osc.start(now);
            osc.stop(now + 0.05);
        } catch (error) {
            console.log('Audio not available');
        }
    }

    showPermissionError() {
        this.photoSection.style.display = 'block';
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            color: #d4af37;
            padding: 20px;
            text-align: center;
            border: 1px solid #d4af37;
            border-radius: 5px;
            margin-top: 15px;
        `;
        errorDiv.textContent = 'Camera access denied. Please enable camera permissions in your browser settings.';
        this.photoSection.appendChild(errorDiv);
    }

    getPhotoData() {
        return this.photoData;
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new CameraHandler();
});
