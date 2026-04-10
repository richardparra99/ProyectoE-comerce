document.addEventListener('DOMContentLoaded', () => {
    // Supabase Configuration (Usando las credenciales de ProyectoX)
    const SUPABASE_URL = 'https://kfomdraudoqctodihvgv.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtmb21kcmF1ZG9xY3RvZGlodmd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4Mjg2MDMsImV4cCI6MjA5MTQwNDYwM30.g3jNnlA1-1yo4XR-G0J2osZpr3ZoB0RgjcOt4hpfa8Q';
    
    // Initialize Supabase Client
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // Elements
    const togglePasswordBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    const toggleIcon = togglePasswordBtn.querySelector('i');
    const loginForm = document.getElementById('loginForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    const emailInput = document.getElementById('email');

    // UI Toggle Elements
    let isRegisterMode = false;
    const formTitle = document.getElementById('formTitle');
    const formSubtitle = document.getElementById('formSubtitle');
    const togglePromptText = document.getElementById('togglePromptText');

    // Mode Toggle Function
    const toggleMode = (e) => {
        if(e) e.preventDefault();
        isRegisterMode = !isRegisterMode;
        
        if (isRegisterMode) {
            formTitle.textContent = 'Crear Cuenta';
            formSubtitle.textContent = 'Regístrate para obtener acceso';
            btnText.textContent = 'Registrarse';
            togglePromptText.innerHTML = '¿Ya tienes una cuenta? <a href="#" id="toggleModeBtn">Inicia Sesión</a>';
        } else {
            formTitle.textContent = 'Bienvenido de nuevo';
            formSubtitle.textContent = 'Ingresa tus credenciales para continuar';
            btnText.textContent = 'Iniciar Sesión';
            togglePromptText.innerHTML = '¿No tienes una cuenta? <a href="#" id="toggleModeBtn">Regístrate ahora</a>';
        }
        
        // Re-attach listener since element was overridden
        document.getElementById('toggleModeBtn').addEventListener('click', toggleMode);
    };

    // Attach initial listener
    document.getElementById('toggleModeBtn').addEventListener('click', toggleMode);

    // Toggle Password Visibility
    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle Icon
        if (type === 'text') {
            toggleIcon.classList.remove('ph-eye');
            toggleIcon.classList.add('ph-eye-slash');
        } else {
            toggleIcon.classList.remove('ph-eye-slash');
            toggleIcon.classList.add('ph-eye');
        }
    });

    // Form submission to Supabase
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        
        const email = emailInput.value;
        const password = passwordInput.value;
        const originalText = btnText.textContent;
        const originalIconClass = btnIcon.className;
        
        // Validation basic
        if(!email || !password) return;

        // Set loading state
        submitBtn.classList.add('loading');
        btnText.textContent = isRegisterMode ? 'Registrando...' : 'Iniciando sesión...';
        btnIcon.className = 'ph ph-spinner-gap btn-icon';
        submitBtn.disabled = true;

        try {
            let data, error;
            
            if (isRegisterMode) {
                // Supabase Sign Up
                const result = await supabase.auth.signUp({
                    email: email,
                    password: password,
                });
                data = result.data;
                error = result.error;
            } else {
                // Supabase Log In
                const result = await supabase.auth.signInWithPassword({
                    email: email,
                    password: password,
                });
                data = result.data;
                error = result.error;
            }

            if (error) {
                throw error;
            }

            // Success state
            submitBtn.classList.remove('loading');
            submitBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
            submitBtn.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.4)';
            btnText.textContent = isRegisterMode ? '¡Registro Exitoso!' : '¡Bienvenido!';
            btnIcon.className = 'ph ph-check-circle btn-icon';
            
            setTimeout(() => {
                if(isRegisterMode) {
                    alert('Usuario registrado con éxito. Revisa los usuarios en el dashboard de Supabase para confirmarlo.');
                    toggleMode(); // Switch back to login
                } else {
                    alert('Sesión iniciada correctamente con Supabase.');
                }
                resetButtonState(originalText, originalIconClass);
            }, 1000);

        } catch (err) {
            console.error('Error Supabase:', err);
            
            // Error State
            submitBtn.classList.remove('loading');
            submitBtn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
            submitBtn.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.4)';
            btnText.textContent = 'Error';
            btnIcon.className = 'ph ph-x-circle btn-icon';
            
            alert(err.message || 'Ocurrió un error al conectar con Supabase');
            
            setTimeout(() => {
                resetButtonState(originalText, originalIconClass);
            }, 1500);
        }
    });

    function resetButtonState(text, iconClass) {
        submitBtn.style.background = '';
        submitBtn.style.boxShadow = '';
        btnText.textContent = text;
        btnIcon.className = iconClass;
        submitBtn.disabled = false;
        if(!isRegisterMode) passwordInput.value = ''; // keep email, reset pass
    }
});
