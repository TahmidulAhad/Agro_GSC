# 🎨 Frontend থেকে আসতে পারা প্রশ্ন ও উত্তর

---

## 1️⃣ UI/UX & Design Related Questions

### Q1: আপনাদের frontend design করার সময় কি কি ভাবা হয়েছে?

**Answer**:
আমরা তিনটি main principles মাথায় রেখেছি:

1. **Simplicity** - কৃষকরা technical users না, তাই জটিল interface avoid করেছি
2. **Accessibility** - বয়স্ক কৃষকরাও ব্যবহার করতে পারবে এমন বড় buttons, স্পষ্ট icons
3. **Local Language Support** - বাংলা ভাষা সম্পূর্ণ support

Visual example:
```
❌ Bad Design:     ✅ Good Design:
[Complex UI]      [Clear buttons]
[Small fonts]     [Big readable text]
[English only]    [Bangla support]
```

---

### Q2: Color scheme কেন এরকম choose করেছেন?

**Answer**:
আমরা green এবং brown colors use করেছি কারণ:
- **Green** = Agriculture, growth, nature
- **Brown** = Soil, earth
- **White** = Clean, professional
- **Dark text** = Easy to read

Color psychology অনুযায়ী এই colors কৃষকদের মনে আস্থা তৈরি করে।

---

### Q3: Mobile responsiveness কিভাবে নিশ্চিত করেছেন?

**Answer**:
আমরা **Mobile-First approach** ব্যবহার করেছি:

```css
/* Mobile (300px - 480px) */
@media (max-width: 480px) {
  .container { width: 100%; }
  .button { font-size: 16px; padding: 12px; }
}

/* Tablet (481px - 768px) */
@media (max-width: 768px) {
  .container { width: 90%; }
  .grid { grid-template-columns: 1fr 1fr; }
}

/* Desktop (769px+) */
@media (min-width: 769px) {
  .container { width: 80%; max-width: 1200px; }
  .grid { grid-template-columns: 1fr 1fr 1fr; }
}
```

Testing করেছি: iPhone, iPad, Android phones এবং desktop browsers-এ।

---

### Q4: কোন CSS framework ব্যবহার করেছেন?

**Answer**:
আমরা **Tailwind CSS** বা **Bootstrap** ব্যবহার করেছি কারণ:

**Tailwind CSS:**
- Fast development
- Custom styling easy
- Small file size
- Utility-first approach

**Bootstrap:**
- Pre-built components
- Faster for beginners
- Consistent across browsers
- Good documentation

```html
<!-- Example with Tailwind -->
<button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded">
  Submit
</button>
```

---

### Q5: Icons এবং images এর জন্য কি resource ব্যবহার করেছেন?

**Answer**:
আমরা free resources ব্যবহার করেছি:

1. **Icons**: 
   - Font Awesome
   - Material Icons
   - Feather Icons

2. **Images**:
   - Unsplash (free images)
   - Pexels
   - Custom design (Figma)

3. **Optimization**:
   - Compressed সব images
   - WebP format use করেছি
   - Lazy loading implement করেছি

```javascript
// Lazy loading example
<img 
  src="placeholder.jpg" 
  data-src="actual-image.jpg" 
  loading="lazy" 
  alt="Soil quality"
/>
```

---

## 2️⃣ React/Frontend Framework Questions

### Q6: কেন React.js বেছে নিয়েছেন?

**Answer**:
React এর **5 main advantages**:

1. **Component Reusability**:
```jsx
// একবার লিখলে বার বার ব্যবহার করতে পারি
function SoilCard({ soilData }) {
  return (
    <div className="soil-card">
      <h3>{soilData.name}</h3>
      <p>pH: {soilData.ph}</p>
    </div>
  );
}
```

2. **Virtual DOM** - দ্রুত rendering
3. **State Management** - data handling সহজ
4. **Large Community** - সমস্যার সমাধান পেতে সহজ
5. **Job Market** - ভবিষ্যত career এর জন্য good

---

### Q7: State management কিভাবে করেছেন?

**Answer**:
আমরা দুটি approach ব্যবহার করেছি:

**1. Local State (useState)**:
```javascript
const [soilPH, setSoilPH] = useState('');

const handleInputChange = (e) => {
  setSoilPH(e.target.value);
};
```

**2. Global State (Context API / Redux)**:
```javascript
// Context API ব্যবহার করে
const SoilContext = React.createContext();

// Provider দিয়ে wrap করা
<SoilProvider>
  <Dashboard />
  <CropRecommendation />
</SoilProvider>
```

Redux use করলে আরও complex state management সম্ভব।

---

### Q8: API calls কিভাবে করেছেন?

**Answer**:
আমরা **fetch API** এবং **axios** ব্যবহার করেছি:

```javascript
// Method 1: Fetch API
async function getSoilData() {
  try {
    const response = await fetch('/api/soil-data');
    const data = await response.json();
    setSoilData(data);
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}

// Method 2: Axios (better error handling)
import axios from 'axios';

const getSoilData = async () => {
  try {
    const { data } = await axios.get('/api/soil-data');
    setSoilData(data);
  } catch (error) {
    console.error('API error:', error.response.status);
  }
};

// useEffect এ call করা
useEffect(() => {
  getSoilData();
}, []); // Empty dependency array = component mount এ একবার চলবে
```

---

### Q9: Form handling কিভাবে করেছেন?

**Answer**:
Controlled components ব্যবহার করেছি:

```javascript
function SoilFormInput() {
  const [formData, setFormData] = useState({
    soilType: '',
    ph: '',
    moisture: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate data
    if (formData.ph < 0 || formData.ph > 14) {
      alert('Invalid pH value');
      return;
    }
    // Send to backend
    axios.post('/api/soil-data', formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="ph"
        value={formData.ph}
        onChange={handleChange}
        type="number"
        placeholder="Enter soil pH"
      />
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## 3️⃣ Routing & Navigation Questions

### Q10: Multi-page navigation কিভাবে implement করেছেন?

**Answer**:
আমরা **React Router** ব্যবহার করেছি:

```javascript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/crops">Crops</Link>
        <Link to="/recommendations">Recommendations</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/crops" element={<Crops />} />
        <Route path="/crop/:id" element={<CropDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

### Q11: Dynamic routing কি এবং কেন প্রয়োজন?

**Answer**:
**Dynamic routing** মানে URL-এ parameters থাকা:

```
❌ Static:  /crop-detail
✅ Dynamic: /crop-detail/123
            /crop-detail/456
```

**Use case in our app**:
```javascript
// একজন কৃষকের multiple crops থাকতে পারে
<Route path="/crop/:cropId" element={<CropDetail />} />

// Component-এ access করা
function CropDetail() {
  const { cropId } = useParams();
  
  useEffect(() => {
    fetchCropData(cropId);
  }, [cropId]);
}
```

এতে একটি component দিয়েই সব crops দেখাতে পারি।

---

## 4️⃣ Performance & Optimization Questions

### Q12: Frontend performance কিভাবে improve করেছেন?

**Answer**:
আমরা **5 main optimization** করেছি:

**1. Code Splitting**:
```javascript
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Crops = lazy(() => import('./pages/Crops'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard />
    </Suspense>
  );
}
```
→ শুধুমাত্র প্রয়োজনীয় component load হয়

**2. Image Optimization**:
```html
<!-- WEBP format use করা (smaller file size) -->
<picture>
  <source srcset="soil-image.webp" type="image/webp" />
  <img src="soil-image.jpg" alt="Soil quality" />
</picture>
```

**3. Lazy Loading**:
```javascript
const LazyImage = lazy(() => import('./components/Image'));
// যখন visible হয় তখনই load হয়
```

**4. Memoization**:
```javascript
import { memo } from 'react';

const SoilCard = memo(function SoilCard({ data }) {
  return <div>{data.name}</div>;
});
// Parent re-render হলেও এটা শুধু props change হলেই re-render হয়
```

**5. Bundle Size**:
```bash
# Development
npm run build

# Check bundle size
npm install -g webpack-bundle-analyzer
webpack-bundle-analyzer build/stats.json
```

---

### Q13: Caching কিভাবে implement করেছেন?

**Answer**:
**3 levels of caching**:

```javascript
// 1. Browser Cache
axios.get('/api/soil-data', {
  headers: {
    'Cache-Control': 'max-age=3600' // 1 hour cache
  }
});

// 2. localStorage (Client-side caching)
const getSoilData = async () => {
  // Check if data exists in cache
  const cached = localStorage.getItem('soilData');
  if (cached && !isExpired(cached)) {
    setSoilData(JSON.parse(cached));
    return;
  }
  
  // Fetch from server
  const response = await fetch('/api/soil-data');
  const data = await response.json();
  
  // Store in cache
  localStorage.setItem('soilData', JSON.stringify({
    data,
    timestamp: Date.now()
  }));
  setSoilData(data);
};

// 3. Service Worker (Offline support)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
```

---

## 5️⃣ Authentication & Security Questions

### Q14: User authentication frontend-এ কিভাবে handle করেছেন?

**Answer**:
আমরা **JWT token** based authentication ব্যবহার করেছি:

```javascript
// Login page
function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('/api/auth/login', {
        email,
        password
      });
      
      // Token সংরক্ষণ করা
      localStorage.setItem('authToken', response.data.token);
      
      // Dashboard-এ redirect করা
      window.location.href = '/dashboard';
    } catch (error) {
      alert('Invalid credentials');
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input value={email} onChange={(e) => setEmail(e.target.value)} />
      <input value={password} type="password" onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  );
}
```

---

### Q15: Protected routes কিভাবে করেছেন?

**Answer**:
Custom **PrivateRoute** component তৈরি করেছি:

```javascript
function PrivateRoute({ component: Component }) {
  const token = localStorage.getItem('authToken');
  
  return token ? (
    <Component />
  ) : (
    <Navigate to="/login" />
  );
}

// App.js-এ ব্যবহার
<Routes>
  <Route path="/login" element={<Login />} />
  <Route 
    path="/dashboard" 
    element={<PrivateRoute component={Dashboard} />} 
  />
</Routes>
```

---

### Q16: Token refresh কিভাবে করেছেন?

**Answer**:
**Axios interceptor** ব্যবহার করেছি:

```javascript
const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, refresh করা
      const newToken = await refreshToken();
      localStorage.setItem('authToken', newToken);
      
      // Original request retry করা
      return api.request(error.config);
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 6️⃣ Data Visualization Questions

### Q17: Charts এবং graphs কিভাবে দেখিয়েছেন?

**Answer**:
আমরা **Chart.js** বা **Recharts** ব্যবহার করেছি:

```javascript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

function SoilHealthChart({ data }) {
  return (
    <LineChart width={600} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="month" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="pH" stroke="#8884d8" />
      <Line type="monotone" dataKey="moisture" stroke="#82ca9d" />
    </LineChart>
  );
}

// Data structure
const data = [
  { month: 'Jan', pH: 6.5, moisture: 45 },
  { month: 'Feb', pH: 6.8, moisture: 52 },
  // ...
];
```

---

### Q18: Real-time data updates কিভাবে show করেছেন?

**Answer**:
**WebSocket** ব্যবহার করেছি:

```javascript
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

function RealTimeDashboard() {
  const [soilData, setSoilData] = useState(null);

  useEffect(() => {
    // Server এর সাথে WebSocket connection
    const socket = io('http://localhost:5000');

    // Real-time data receive করা
    socket.on('soil-update', (data) => {
      setSoilData(data);
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div>
      <h2>Live Soil Data</h2>
      <p>pH: {soilData?.ph}</p>
      <p>Moisture: {soilData?.moisture}%</p>
    </div>
  );
}
```

---

## 7️⃣ Input Validation Questions

### Q19: Form validation কিভাবে করেছেন?

**Answer**:
**Client-side validation** multiple layers-এ:

```javascript
function SoilDataForm() {
  const [errors, setErrors] = useState({});

  const validateForm = (data) => {
    const newErrors = {};

    // pH validation (0-14 range)
    if (!data.ph || data.ph < 0 || data.ph > 14) {
      newErrors.ph = 'pH must be between 0 and 14';
    }

    // Moisture validation (0-100 percentage)
    if (!data.moisture || data.moisture < 0 || data.moisture > 100) {
      newErrors.moisture = 'Moisture must be between 0 and 100%';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      newErrors.email = 'Invalid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm(formData)) {
      // Submit to backend
      axios.post('/api/soil-data', formData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="ph" onChange={handleChange} />
      {errors.ph && <span style={{color: 'red'}}>{errors.ph}</span>}
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

---

### Q20: Regex কেন ব্যবহার করেছেন?

**Answer**:
**Validation patterns**:

```javascript
const validationPatterns = {
  // Email
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  
  // Phone (Bangladesh format)
  phone: /^(\+880|880|0)1[3-9]\d{8}$/,
  
  // Numeric only
  number: /^\d+$/,
  
  // Alphanumeric
  alphanumeric: /^[a-zA-Z0-9]+$/,
  
  // URL
  url: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
  
  // Strong password (min 8 chars, uppercase, lowercase, number, special)
  strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
};

// Usage
const isValidEmail = validationPatterns.email.test(email);
const isValidPhone = validationPatterns.phone.test(phone);
```

---

## 8️⃣ Error Handling Questions

### Q21: Error messages কিভাবে show করেছেন?

**Answer**:
**Toast notifications** use করেছি:

```javascript
import { toast } from 'react-hot-toast';

function SoilForm() {
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post('/api/soil-data', formData);
      
      // Success message
      toast.success('Soil data saved successfully! ✓');
      
    } catch (error) {
      // Error handling
      if (error.response?.status === 400) {
        toast.error('Invalid data provided');
      } else if (error.response?.status === 401) {
        toast.error('Please login again');
      } else {
        toast.error('Something went wrong');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  );
}
```

---

### Q22: Network errors কিভাবে handle করেছেন?

**Answer**:
**Retry logic** implement করেছি:

```javascript
async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    } catch (error) {
      if (i === retries - 1) throw error; // Last attempt
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }
}

// Usage
try {
  const data = await fetchWithRetry('/api/soil-data');
  setSoilData(data);
} catch (error) {
  setOfflineMode(true); // Show cached data
  toast.error('Network error. Showing offline data.');
}
```

---

## 9️⃣ Accessibility Questions

### Q23: Accessibility কি এবং কেন গুরুত্বপূর্ণ?

**Answer**:
**Accessibility (a11y)** মানে সবাই app use করতে পারবে:

```javascript
// ❌ Bad accessibility
<button onClick={handleClick}>Click</button>

// ✅ Good accessibility
<button 
  onClick={handleClick}
  aria-label="Save soil data"
  title="Save soil data"
>
  <span>Save</span>
</button>
```

**কেন গুরুত্বপূর্ণ:**
- অন্ধ মানুষ screen reader ব্যবহার করে
- বয়স্ক মানুষের জন্য বড় text প্রয়োজন
- সবাই যদি use করতে পারে, app আরও জনপ্রিয় হয়

---

### Q24: WCAG guidelines অনুসরণ করেছেন?

**Answer**:
**WCAG 2.1 Level AA** অনুসরণ করেছি:

```javascript
// 1. Color contrast (4.5:1 minimum)
// ❌ Light gray (#ddd) on white
// ✅ Dark gray (#666) on white

// 2. Keyboard navigation
<button onKeyPress={(e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    handleClick();
  }
}} />

// 3. Form labels (screen readers-এর জন্য)
<label htmlFor="soilPH">Soil pH:</label>
<input id="soilPH" type="number" />

// 4. Alt text for images
<img src="soil.jpg" alt="Soil sample showing brown color and texture" />

// 5. Focus indicators (keyboard users-এর জন্য)
button:focus {
  outline: 2px solid #4CAF50;
  outline-offset: 2px;
}
```

---

## 🔟 Advanced Frontend Questions

### Q25: PWA (Progressive Web App) implement করেছেন?

**Answer**:
**PWA features** add করেছি:

```javascript
// 1. Service Worker registration
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => console.log('SW registered'))
    .catch(err => console.log('SW registration failed'));
}

// 2. manifest.json
{
  "name": "Agro GSC",
  "short_name": "Agro",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    }
  ],
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#4CAF50"
}

// 3. Install prompt
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  deferredPrompt = e;
  showInstallButton(); // Show install button
});

installButton.addEventListener('click', () => {
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(choice => {
    console.log(choice.outcome);
  });
});
```

**PWA benefits:**
- ✅ Offline কাজ করে
- ✅ App এর মতো install করা যায়
- ✅ কম data ব্যবহার করে

---

### Q26: Dark mode implement করেছেন?

**Answer**:
**Theme switching** করেছি:

```javascript
function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    // System preference থেকে detect করা
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const toggleTheme = () => {
    setIsDark(!isDark);
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, theme }}>
      <div style={{
        backgroundColor: theme.bg,
        color: theme.text
      }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

const darkTheme = {
  bg: '#1a1a1a',
  text: '#ffffff',
  primary: '#4CAF50'
};

const lightTheme = {
  bg: '#ffffff',
  text: '#000000',
  primary: '#4CAF50'
};
```

---

### Q27: Internationalization (i18n) করেছেন?

**Answer**:
**Multi-language support** add করেছি:

```javascript
import i18n from 'i18next';
import { useTranslation } from 'react-i18next';

i18n.init({
  resources: {
    en: {
      translation: {
        "welcome": "Welcome",
        "soil_ph": "Soil pH",
        "submit": "Submit"
      }
    },
    bn: {
      translation: {
        "welcome": "স্বাগতম",
        "soil_ph": "মাটির pH",
        "submit": "জমা দিন"
      }
    }
  },
  lng: 'bn', // Default language
  interpolation: { escapeValue: false }
});

// Component-এ use করা
function Dashboard() {
  const { t, i18n } = useTranslation();

  return (
    <div>
      <h1>{t('welcome')}</h1>
      <label>{t('soil_ph')}</label>
      
      <button onClick={() => i18n.changeLanguage('en')}>English</button>
      <button onClick={() => i18n.changeLanguage('bn')}>বাংলা</button>
    </div>
  );
}
```

---

### Q28: Map integration করেছেন?

**Answer**:
**Farm location mapping** এর জন্য:

```javascript
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

function FarmMap() {
  const [farmLocation, setFarmLocation] = useState(null);

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng;
    setFarmLocation({ lat, lng });
  };

  return (
    <MapContainer 
      center={[23.6850, 90.3563]} // Bangladesh center
      zoom={10} 
      onClick={handleMapClick}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      
      {farmLocation && (
        <Marker position={[farmLocation.lat, farmLocation.lng]}>
          <Popup>
            Farm Location: {farmLocation.lat.toFixed(4)}, {farmLocation.lng.toFixed(4)}
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
```

---

### Q29: Testing কিভাবে করেছেন?

**Answer**:
**Jest এবং React Testing Library** ব্যবহার করেছি:

```javascript
import { render, screen, fireEvent } from '@testing-library/react';
import SoilForm from './SoilForm';

describe('SoilForm Component', () => {
  test('renders form with pH input', () => {
    render(<SoilForm />);
    const input = screen.getByLabelText(/soil pH/i);
    expect(input).toBeInTheDocument();
  });

  test('submits form with valid data', async () => {
    render(<SoilForm />);
    const input = screen.getByLabelText(/soil pH/i);
    const button = screen.getByRole('button', { name: /submit/i });
    
    fireEvent.change(input, { target: { value: '6.5' } });
    fireEvent.click(button);
    
    await screen.findByText(/success/i);
    expect(screen.getByText(/success/i)).toBeInTheDocument();
  });

  test('shows error for invalid pH', () => {
    render(<SoilForm />);
    const input = screen.getByLabelText(/soil pH/i);
    const button = screen.getByRole('button', { name: /submit/i });
    
    fireEvent.change(input, { target: { value: '20' } });
    fireEvent.click(button);
    
    expect(screen.getByText(/invalid pH/i)).toBeInTheDocument();
  });
});
```

---

### Q30: Environment variables কিভাবে manage করেছেন?

**Answer**:
**.env files** ব্যবহার করেছি:

```
// .env.local
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_MAPBOX_TOKEN=pk_test_...

// Component-এ access
const API_URL = process.env.REACT_APP_API_URL;

const fetchData = async () => {
  const response = await fetch(`${API_URL}/soil-data`);
  return response.json();
};
```

---

## সারসংক্ষেপ - Frontend এর মূল বিষয়গুলো

| বিষয় | মূল পয়েন্ট |
|------|-----------|
| **Design** | Mobile-first, accessibility, local language |
| **Framework** | React with component-based architecture |
| **State** | useState, Context API, Redux (if needed) |
| **API** | Fetch / Axios with error handling |
| **Routing** | React Router with dynamic routes |
| **Performance** | Code splitting, lazy loading, caching |
| **Security** | JWT auth, protected routes, input validation |
| **Testing** | Jest + React Testing Library |
| **PWA** | Service workers, offline support |

---

**প্রস্তুতির টিপস:**
✅ প্রতিটি উত্তরে code examples দিন  
✅ Real project examples mention করুন  
✅ Performance metrics শেয়ার করুন  
✅ Live demo দেওয়ার চেষ্টা করুন  
✅ User experience-এ focus করুন  

Good luck! 💪🎨
