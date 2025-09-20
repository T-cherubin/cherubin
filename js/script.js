document.addEventListener('DOMContentLoaded', function() {
        // Animate progress bars when they come into view
        const progressBars = document.querySelectorAll('.progress-bar');
        
        if (progressBars.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const width = entry.target.getAttribute('data-width') || entry.target.style.width;
                        entry.target.style.width = '0';
                        setTimeout(() => {
                            entry.target.style.width = width;
                        }, 100);
                    }
                });
            }, { threshold: 0.5 });
            
            progressBars.forEach(bar => {
                // Store original width in data attribute
                bar.setAttribute('data-width', bar.style.width);
                observer.observe(bar);
            });
        }

        // Scroll to top functionality - only if element exists
        const scrollToTopBtn = document.querySelector('.scroll-to-top');
        if (scrollToTopBtn) {
            scrollToTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
            
            // Show/hide scroll to top button based on scroll position
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > 300) {
                    scrollToTopBtn.style.opacity = '1';
                    scrollToTopBtn.style.visibility = 'visible';
                } else {
                    scrollToTopBtn.style.opacity = '0';
                    scrollToTopBtn.style.visibility = 'hidden';
                }
            });
        }

        // Smooth scrolling for navigation links - only if navbar exists
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    
                    const targetId = this.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        window.scrollTo({
                            top: targetElement.offsetTop - 80,
                            behavior: 'smooth'
                        });
                    }
                });
            });
            
            // Navbar background change on scroll
            window.addEventListener('scroll', function() {
                if (window.scrollY > 50) {
                    navbar.style.padding = '10px 0';
                    navbar.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
                } else {
                    navbar.style.padding = '20px 0';
                    navbar.style.backgroundColor = 'var(--dark-color)';
                }
            });
            
            // Update active nav link on scroll
            const sections = document.querySelectorAll('section');
            const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
            
            window.addEventListener('scroll', function() {
                let current = '';
                
                sections.forEach(section => {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.clientHeight;
                    if (pageYOffset >= sectionTop - 100) {
                        current = section.getAttribute('id');
                    }
                });
                
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${current}`) {
                        link.classList.add('active');
                    }
                });
            });
        }
    });

document.addEventListener('DOMContentLoaded', function() {
    // Gallery navigation
    const track = document.getElementById('galleryTrack');
    const prevBtn = document.querySelector('.prev-arrow');
    const nextBtn = document.querySelector('.next-arrow');
    const items = document.querySelectorAll('.gallery-item');
    const indicators = document.querySelectorAll('.gallery-indicator');
    
    if (track && items.length > 0) {
        let currentPosition = 0;
        let itemsPerView = calculateItemsPerView();
        
        function calculateItemsPerView() {
            if (window.innerWidth >= 1200) return 3;
            if (window.innerWidth >= 992) return 3;
            if (window.innerWidth >= 768) return 2;
            return 1;
        }
        
        function updateGallery() {
            const itemWidth = items[0].offsetWidth + parseInt(getComputedStyle(track).gap);
            track.style.transform = `translateX(-${currentPosition * itemWidth}px)`;
            updateIndicators();
        }
        
        function updateIndicators() {
            indicators.forEach((indicator, index) => {
                if (index === currentPosition) {
                    indicator.classList.add('active');
                } else {
                    indicator.classList.remove('active');
                }
            });
        }
        
        function nextSlide() {
            const maxPosition = Math.max(0, items.length - itemsPerView);
            if (currentPosition < maxPosition) {
                currentPosition++;
                updateGallery();
            } else if (currentPosition === maxPosition) {
                // Revenir au début si on est à la fin
                currentPosition = 0;
                updateGallery();
            }
        }
        
        function prevSlide() {
            if (currentPosition > 0) {
                currentPosition--;
                updateGallery();
            } else {
                // Aller à la fin si on est au début
                currentPosition = Math.max(0, items.length - itemsPerView);
                updateGallery();
            }
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', nextSlide);
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', prevSlide);
        }
        
        // Navigation par indicateurs
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                currentPosition = index;
                updateGallery();
            });
        });
        
        // Touch swipe for mobile
        let startX = 0;
        let endX = 0;
        
        track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });
        
        track.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
        }, { passive: true });
        
        function handleSwipe() {
            const swipeThreshold = 50;
            if (startX - endX > swipeThreshold) {
                nextSlide(); // Swipe left
            } else if (endX - startX > swipeThreshold) {
                prevSlide(); // Swipe right
            }
        }
        
        // Handle window resize
        window.addEventListener('resize', () => {
            itemsPerView = calculateItemsPerView();
            // Ajuster la position actuelle si nécessaire
            const maxPosition = Math.max(0, items.length - itemsPerView);
            if (currentPosition > maxPosition) {
                currentPosition = maxPosition;
            }
            updateGallery();
        });
        
        // Auto-slide (optionnel)
        let autoSlideInterval = setInterval(nextSlide, 5000);
        
        // Pause auto-slide on hover
        track.addEventListener('mouseenter', () => {
            clearInterval(autoSlideInterval);
        });
        
        track.addEventListener('mouseleave', () => {
            autoSlideInterval = setInterval(nextSlide, 5000);
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                prevSlide();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
            }
        });
        
        // Initial update
        updateGallery();
    }
});

    document.addEventListener('DOMContentLoaded', function() {
        // Text rotation effect
        const TxtRotate = function(el, toRotate, period) {
            this.toRotate = toRotate;
            this.el = el;
            this.loopNum = 0;
            this.period = parseInt(period, 10) || 2000;
            this.txt = '';
            this.tick();
            this.isDeleting = false;
        };

        TxtRotate.prototype.tick = function() {
            const i = this.loopNum % this.toRotate.length;
            const fullTxt = this.toRotate[i];

            if (this.isDeleting) {
                this.txt = fullTxt.substring(0, this.txt.length - 1);
            } else {
                this.txt = fullTxt.substring(0, this.txt.length + 1);
            }

            this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

            let that = this;
            let delta = 300 - Math.random() * 100;

            if (this.isDeleting) {
                delta /= 2;
            }

            if (!this.isDeleting && this.txt === fullTxt) {
                delta = this.period;
                this.isDeleting = true;
            } else if (this.isDeleting && this.txt === '') {
                this.isDeleting = false;
                this.loopNum++;
                delta = 500;
            }

            setTimeout(function() {
                that.tick();
            }, delta);
        };

        // Initialize text rotation
        const elements = document.getElementsByClassName('changing-text');
        for (let i = 0; i < elements.length; i++) {
            const toRotate = elements[i].getAttribute('data-rotate');
            const period = elements[i].getAttribute('data-period');
            if (toRotate) {
                new TxtRotate(elements[i], JSON.parse(toRotate), period);
            }
        }
    });