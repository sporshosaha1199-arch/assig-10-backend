import { Router } from 'express';
import { DB, hashPassword } from '../db';
import { generateToken, authenticate } from '../middleware/auth';
import { User } from '../types';

const router = Router();

// Register
router.post('/register', async (req, res) => {
  const { name, email, password, confirmPassword, role } = req.body;

  if (!name || !email || !password || !confirmPassword || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  if (role !== 'user' && role !== 'artist') {
    return res.status(400).json({ error: 'Invalid user registration role' });
  }

  const existing = await DB.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'Email already registered' });
  }

  const newUser: User = {
    _id: 'user_' + Math.random().toString(36).substr(2, 9),
    name,
    email: email.toLowerCase(),
    role,
    subscriptionTier: 'free',
    wishlist: [],
    avatar: `https://images.unsplash.com/photo-${['1535713875002-d1d0cf377fde', '1570295999919-56ceb5ecca61', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d'][Math.floor(Math.random() * 4)]}?w=150&auto=format&fit=crop&q=80`,
    createdAt: new Date().toISOString(),
  };

  await DB.createUser({
    ...newUser,
    passwordHash: hashPassword(password),
  });

  const token = generateToken(newUser);
  res.status(201).json({ token, user: newUser });
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const userRecord = await DB.findUserByEmail(email);
  if (!userRecord || userRecord.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user: User = {
    _id: userRecord._id,
    name: userRecord.name,
    email: userRecord.email,
    role: userRecord.role,
    subscriptionTier: userRecord.subscriptionTier,
    wishlist: userRecord.wishlist || [],
    avatar: userRecord.avatar,
    createdAt: userRecord.createdAt,
  };

  const token = generateToken(user);
  res.json({ token, user });
});

// Me Session Info
router.get('/me', authenticate, (req: any, res) => {
  res.json({ user: req.user });
});

// Google OAuth URL generator
router.get('/google/url', (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  
  // Construct redirect URI dynamically
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  
  if (!googleClientId) {
    // If no Client ID is configured, return the simulator url
    const simulatorUrl = `/api/auth/google/simulator?redirect_uri=${encodeURIComponent(redirectUri)}`;
    return res.json({ url: simulatorUrl, isDemo: true });
  }
  
  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account'
  });
  
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  res.json({ url: authUrl, isDemo: false });
});

// Google login simulation
router.get('/google/simulator', (req, res) => {
  const redirectUri = req.query.redirect_uri as string;
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sign in with Google (Simulation Mode)</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap" rel="stylesheet">
      <style>
        body { font-family: 'Roboto', sans-serif; }
      </style>
    </head>
    <body class="bg-gray-50 flex items-center justify-center min-h-screen">
      <div class="bg-white p-8 rounded-lg shadow-md max-w-sm w-full border border-gray-200">
        <!-- Google Logo -->
        <div class="flex justify-center mb-6">
          <svg class="h-8" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <g transform="matrix(1, 0, 0, 1, 0, 0)">
              <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.6h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.4c0,-0.38 -0.04,-0.74 -0.1,-1" fill="#4285F4"/>
              <path d="M12,20.5c2.3,0 4.23,-0.76 5.64,-2.08l-3.3,-2.6c-0.92,0.6 -2.1,0.98 -3.54,0.98 -2.72,0 -5.02,-1.84 -5.84,-4.3H1.54v2.7C2.98,18.06 7.16,20.5 12,20.5z" fill="#34A853"/>
              <path d="M6.16,12.5c-0.22,-0.66 -0.34,-1.36 -0.34,-2.1c0,-0.74 0.12,-1.44 0.34,-2.1V5.6H1.54C0.56,7.56 0,9.75 0,12c0,2.25 0.56,4.44 1.54,6.4l4.62,-3.9z" fill="#FBBC05"/>
              <path d="M12,5.7c1.62,0 3.06,0.56 4.21,1.64l3.15,-3.15C17.43,2.4 14.9,1.5 12,1.5 7.16,1.5 2.98,3.94 1.54,6.8l4.62,3.9C6.98,8.24 9.28,5.7 12,5.7z" fill="#EA4335"/>
            </g>
          </svg>
        </div>
        
        <h2 class="text-xl font-medium text-gray-800 text-center mb-1">Choose an account</h2>
        <p class="text-sm text-gray-500 text-center mb-6">to continue to <span class="font-medium text-blue-600">ArtHub</span></p>
        
        <div class="space-y-3">
          <!-- Option 1 -->
          <button onclick="selectAccount('alice@arthub.com', 'Alice Johnson', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80')" class="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left cursor-pointer">
            <img class="w-10 h-10 rounded-full mr-3 object-cover" src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80" alt="Alice">
            <div class="flex-grow">
              <p class="text-sm font-medium text-gray-700">Alice Johnson</p>
              <p class="text-xs text-gray-500">alice@arthub.com</p>
            </div>
          </button>
          
          <!-- Option 2 -->
          <button onclick="selectAccount('muhaiminul.engr@gmail.com', 'Muhaiminul Islam', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80')" class="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-left cursor-pointer">
            <img class="w-10 h-10 rounded-full mr-3 object-cover" src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80" alt="Muhaiminul">
            <div class="flex-grow">
              <p class="text-sm font-medium text-gray-700">Muhaiminul Islam</p>
              <p class="text-xs text-gray-500">muhaiminul.engr@gmail.com</p>
            </div>
          </button>

          <!-- Divider -->
          <div class="flex items-center my-4">
            <div class="flex-grow border-t border-gray-200"></div>
            <span class="px-2 text-xs text-gray-400">Or use a custom user</span>
            <div class="flex-grow border-t border-gray-200"></div>
          </div>

          <!-- Custom Account Form -->
          <form id="customForm" onsubmit="handleCustomSubmit(event)" class="space-y-3">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
              <input type="email" id="customEmail" placeholder="your.email@example.com" required class="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Full Name</label>
              <input type="text" id="customName" placeholder="Your Name" required class="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500">
            </div>
            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md text-sm transition cursor-pointer">
              Sign in with custom identity
            </button>
          </form>
        </div>

        <p class="text-xs text-center text-gray-400 mt-6 leading-relaxed">
          This is a simulated Google login because Google OAuth keys are not yet configured in your secrets.
        </p>
      </div>

      <script>
        const redirectUri = decodeURIComponent("${encodeURIComponent(redirectUri)}");
        
        function selectAccount(email, name, picture) {
          const params = new URLSearchParams({
            code: 'simulated_code',
            email: email,
            name: name,
            picture: picture
          });
          window.location.href = redirectUri + '?' + params.toString();
        }

        function handleCustomSubmit(e) {
          e.preventDefault();
          const email = document.getElementById('customEmail').value;
          const name = document.getElementById('customName').value;
          const picture = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
          selectAccount(email, name, picture);
        }
      </script>
    </body>
    </html>
  `);
});

// Google OAuth callback
router.get('/google/callback', async (req, res) => {
  const { code, email, name, picture } = req.query;

  let userEmail = '';
  let userName = '';
  let userAvatar = '';

  if (code === 'simulated_code') {
    userEmail = (email as string || '').toLowerCase();
    userName = name as string || 'Google User';
    userAvatar = picture as string || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
  } else {
    // Real Google code exchange
    try {
      const googleClientId = process.env.GOOGLE_CLIENT_ID;
      const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
      
      const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      const redirectUri = `${baseUrl}/api/auth/google/callback`;

      // 1. Exchange authorization code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code: code as string,
          client_id: googleClientId!,
          client_secret: googleClientSecret!,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        }).toString()
      });

      if (!tokenResponse.ok) {
        const errorText = await tokenResponse.text();
        throw new Error(`Google token exchange failed: ${errorText}`);
      }

      const tokens = await tokenResponse.json();
      const accessToken = tokens.access_token;

      // 2. Fetch user profile info
      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!profileResponse.ok) {
        const errorText = await profileResponse.text();
        throw new Error(`Google profile fetch failed: ${errorText}`);
      }

      const profile = await profileResponse.json();
      userEmail = (profile.email || '').toLowerCase();
      userName = profile.name || 'Google User';
      userAvatar = profile.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';

    } catch (err: any) {
      console.error('Google login error:', err);
      return res.status(500).send(`
        <html>
          <body>
            <h2>Google Authentication Failed</h2>
            <p>${err.message || err}</p>
            <button onclick="window.close()">Close Window</button>
          </body>
        </html>
      `);
    }
  }

  if (!userEmail) {
    return res.status(400).send('<h2>Google Authentication Failed: No email returned.</h2>');
  }

  // Look up user in database
  let dbUser = await DB.findUserByEmail(userEmail);
  
  if (!dbUser) {
    // Register new user automatically
    const newUser: User = {
      _id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: userName,
      email: userEmail,
      role: 'user', // Default group role
      subscriptionTier: 'free',
      wishlist: [],
      avatar: userAvatar,
      createdAt: new Date().toISOString(),
    };

    dbUser = await DB.createUser({
      ...newUser,
      passwordHash: hashPassword(Math.random().toString(36)), // Random unused password hash for secure login
    });
  }

  // Generate session token
  const userPayload: User = {
    _id: dbUser._id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    subscriptionTier: dbUser.subscriptionTier,
    wishlist: dbUser.wishlist || [],
    avatar: dbUser.avatar,
    createdAt: dbUser.createdAt,
  };

  const token = generateToken(userPayload);

  // Send success message to parent window and close popup
  res.send(`
    <html>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({
              type: 'OAUTH_AUTH_SUCCESS',
              token: '${token}',
              user: ${JSON.stringify(userPayload)}
            }, '*');
            window.close();
          } else {
            // Store session token locally and redirect home
            localStorage.setItem('arthub_token', '${token}');
            window.location.href = '/';
          }
        </script>
        <p>Authentication successful. This window should close automatically.</p>
      </body>
    </html>
  `);
});

export default router;
