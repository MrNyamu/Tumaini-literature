# Tumaini Literature - QR Book Sales with M-Pesa

## Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your M-Pesa API credentials

# Push database schema
npx prisma db push

# Start development server
npm run dev
```

Visit http://localhost:3000

## M-Pesa Configuration

1. Register at https://developer.safaricom.co.ke
2. Create a Daraja API app
3. Get your Consumer Key, Consumer Secret, and Passkey
4. Set `MPESA_ENVIRONMENT=sandbox` for testing
5. Set `MPESA_CALLBACK_URL` to your public URL (use ngrok for local testing)

## DigitalOcean Deployment

### Droplet Setup

```bash
# SSH into your droplet
ssh root@your-droplet-ip

# Install Docker
curl -fsSL https://get.docker.com | sh

# Create app directory
mkdir -p /opt/tumaini-literature

# Create .env file on the server
nano /opt/tumaini-literature/.env
```

### GitHub Secrets

Add these secrets in your GitHub repo (Settings > Secrets):

- `DROPLET_HOST` - Your droplet IP address
- `DROPLET_USER` - SSH user (usually `root`)
- `DROPLET_SSH_KEY` - Your private SSH key

### Deploy

Push to `main` branch to trigger automatic deployment.

## Features

- Book management (add, edit, delete with image upload)
- QR code generation for each book page
- M-Pesa STK Push payment integration
- Order tracking with payment status
- Responsive design
