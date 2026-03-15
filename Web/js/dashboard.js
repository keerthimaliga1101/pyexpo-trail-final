/**
 * Dashboard Controller
 * Manages dashboard sections, camera, and user session
 */

class DashboardController {
    constructor() {
        this.currentSection = 'profile';
        this.cameraActive = false;
        this.cameraStream = null;
        
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupCameraControls();
        this.setupLogout();
        this.loadUserData();
        this.setupAttendanceData();
    }

    // Navigation Setup
    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(button => {
            button.addEventListener('click', (e) => this.switchSection(e));
        });
    }

    switchSection(e) {
        const sectionName = e.currentTarget.getAttribute('data-section');
        const sections = document.querySelectorAll('.section');
        const navButtons = document.querySelectorAll('.nav-btn');

        // Remove active state from all sections and buttons
        sections.forEach(section => section.classList.remove('active'));
        navButtons.forEach(btn => btn.classList.remove('active'));

        // Add active state to selected section and button
        document.getElementById(sectionName).classList.add('active');
        e.currentTarget.classList.add('active');

        this.currentSection = sectionName;

        // If switching away from camera, stop camera
        if (sectionName !== 'camera' && this.cameraActive) {
            this.stopCamera();
        }

        console.log('Switched to section:', sectionName);
    }

    // Camera Controls
    setupCameraControls() {
        const startBtn = document.getElementById('startCameraBtn');
        const captureBtn = document.getElementById('captureCameraBtn');
        const stopBtn = document.getElementById('stopCameraBtn');
        const downloadBtn = document.getElementById('downloadImageBtn');

        startBtn?.addEventListener('click', () => this.startCamera());
        captureBtn?.addEventListener('click', () => this.capturePhoto());
        stopBtn?.addEventListener('click', () => this.stopCamera());
        downloadBtn?.addEventListener('click', () => this.downloadPhoto());
    }

    async startCamera() {
        try {
            this.cameraStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });

            const video = document.getElementById('cameraFeed');
            video.srcObject = this.cameraStream;
            video.style.display = 'block';

            // Hide placeholder
            document.querySelector('.camera-placeholder').style.display = 'none';

            // Update button states
            document.getElementById('startCameraBtn').style.display = 'none';
            document.getElementById('captureCameraBtn').style.display = 'flex';
            document.getElementById('stopCameraBtn').style.display = 'flex';

            this.cameraActive = true;
            console.log('Camera started');
        } catch (error) {
            console.error('Error accessing camera:', error);
            this.showCameraError('Unable to access camera. Please check permissions.');
        }
    }

    async capturePhoto() {
        try {
            const video = document.getElementById('cameraFeed');
            const canvas = document.getElementById('cameraCanvas');

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            const context = canvas.getContext('2d');
            context.drawImage(video, 0, 0);

            // Play camera flash
            this.playFlash();

            // Show captured image
            const capturedImg = document.getElementById('capturedImage');
            capturedImg.src = canvas.toDataURL('image/jpeg', 0.95);
            capturedImg.style.display = 'block';

            video.style.display = 'none';
            document.querySelector('.camera-placeholder').style.display = 'none';

            // Update buttons
            document.getElementById('captureCameraBtn').style.display = 'none';
            document.getElementById('stopCameraBtn').style.display = 'flex';
            document.getElementById('downloadImageBtn').style.display = 'flex';

            this.playShutterSound();
            console.log('Photo captured');
        } catch (error) {
            console.error('Error capturing photo:', error);
            this.showCameraError('Error capturing photo. Please try again.');
        }
    }

    async stopCamera() {
        try {
            if (this.cameraStream) {
                this.cameraStream.getTracks().forEach(track => track.stop());
                this.cameraStream = null;
            }

            const video = document.getElementById('cameraFeed');
            const capturedImg = document.getElementById('capturedImage');

            video.style.display = 'none';
            capturedImg.style.display = 'none';

            // Reset buttons
            document.getElementById('startCameraBtn').style.display = 'flex';
            document.getElementById('captureCameraBtn').style.display = 'none';
            document.getElementById('stopCameraBtn').style.display = 'none';
            document.getElementById('downloadImageBtn').style.display = 'none';

            // Show placeholder
            document.querySelector('.camera-placeholder').style.display = 'flex';

            this.cameraActive = false;
            console.log('Camera stopped');
        } catch (error) {
            console.error('Error stopping camera:', error);
        }
    }

    downloadPhoto() {
        try {
            const capturedImg = document.getElementById('capturedImage');
            if (capturedImg.src) {
                const link = document.createElement('a');
                link.href = capturedImg.src;
                link.download = `photo_${new Date().getTime()}.jpg`;
                link.click();
                console.log('Photo downloaded');
            }
        } catch (error) {
            console.error('Error downloading photo:', error);
        }
    }

    playFlash() {
        const canvas = document.getElementById('cameraCanvas');
        canvas.style.opacity = '1';
        canvas.style.display = 'block';
        setTimeout(() => {
            canvas.style.opacity = '0';
            setTimeout(() => {
                canvas.style.display = 'none';
                canvas.style.opacity = '1';
            }, 100);
        }, 100);
    }

    playShutterSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioContext.currentTime;

            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();

            osc.connect(gain);
            gain.connect(audioContext.destination);

            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);

            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

            osc.start(now);
            osc.stop(now + 0.1);
        } catch (error) {
            console.log('Audio not available');
        }
    }

    showCameraError(message) {
        const display = document.querySelector('.camera-display');
        const placeholder = document.querySelector('.camera-placeholder');
        placeholder.innerHTML = `<span>❌</span><p>${message}</p>`;
    }

    // Logout
    setupLogout() {
        const logoutBtn = document.getElementById('logoutBtn');
        logoutBtn?.addEventListener('click', () => this.logout());
    }

    logout() {
        // Clear session
        sessionStorage.removeItem('userSession');
        
        // Stop camera if running
        if (this.cameraActive) {
            this.stopCamera();
        }

        // Redirect to login
        window.location.href = 'index.html';
    }

    // Load User Data
    loadUserData() {
        // Set default user data for standalone usage
        const defaultUser = 'Guest User';
        
        // Update welcome text
        document.getElementById('welcomeText').textContent = `Welcome, ${defaultUser}`;
        
        // Update profile section with default values
        document.getElementById('profileUsername').textContent = defaultUser;
        document.getElementById('profileLoginTime').textContent = new Date().toLocaleString();
        document.getElementById('totalSessions').textContent = '1';
        document.getElementById('lastActive').textContent = 'Just now';
        document.getElementById('memberSince').textContent = new Date().toLocaleDateString();
    }

    // Setup Attendance Data
    setupAttendanceData() {
        // Calculate attendance statistics from the table
        const cells = document.querySelectorAll('.status-badge');
        let presentCount = 0;
        let absentCount = 0;
        
        cells.forEach(cell => {
            if (cell.classList.contains('present')) {
                presentCount++;
            } else if (cell.classList.contains('absent')) {
                absentCount++;
            }
        });
        
        const totalClasses = presentCount + absentCount;
        const attendanceRate = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

        document.getElementById('presentDays').textContent = presentCount;
        document.getElementById('absentDays').textContent = absentCount;
        document.getElementById('attendanceRate').textContent = attendanceRate + '%';
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DashboardController();
});
