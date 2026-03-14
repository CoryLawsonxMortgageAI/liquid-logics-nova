# Automatic Deployment Setup

## 🚀 Overview

The Liquid Logics Nova Intelligence platform is now configured for **automatic deployment** on every push to the main branch.

## 📋 GitHub Repository

**URL**: https://github.com/CoryLawsonxMortgageAI/liquid-logics-nova

**Total Commits**: 2
- Initial commit: Complete platform with 109 files
- Deployment pipeline: CI/CD configuration

## 🔄 CI/CD Pipeline

### Workflow File
`.github/workflows/ci-cd.yml`

### Pipeline Stages

```
┌─────────────────────────────────────────────────────────────────┐
│                     PUSH TO MAIN BRANCH                          │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 1. QUALITY CHECKS                                                │
│    ├── TypeScript Compilation ✅                                 │
│    ├── ESLint Code Quality ✅                                    │
│    └── Unit Tests ✅                                             │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. SECURITY SCAN                                                 │
│    ├── NPM Audit                                                 │
│    └── Trivy Vulnerability Scan                                  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. BUILD & PUSH                                                  │
│    ├── Build API Docker Image                                    │
│    ├── Build Worker Docker Image                                 │
│    └── Push to GitHub Container Registry (GHCR)                  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. DEPLOY TO STAGING                                             │
│    └── Automatic deployment to staging environment               │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. DEPLOY TO PRODUCTION                                          │
│    └── Automatic deployment to production (after staging)        │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. SMOKE TESTS                                                   │
│    ├── Health checks                                             │
│    └── E2E tests                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🔐 Required Secrets

Configure these secrets in your GitHub repository:

### Go to: Settings → Secrets and variables → Actions

| Secret Name | Description | Required For |
|-------------|-------------|--------------|
| `SSH_PRIVATE_KEY` | SSH key for server access | Production deployment |
| `STAGING_HOST` | Staging server IP/hostname | Staging deployment |
| `STAGING_USER` | Staging server username | Staging deployment |
| `PRODUCTION_HOST` | Production server IP/hostname | Production deployment |
| `PRODUCTION_USER` | Production server username | Production deployment |
| `DATABASE_URL` | PostgreSQL connection string | Runtime |
| `DB_PASSWORD` | Database password | Runtime |
| `JWT_SECRET` | JWT signing secret | Runtime |
| `ANTHROPIC_API_KEY` | Claude API key | AI Agents |
| `OPENAI_API_KEY` | OpenAI API key | AI Agents |
| `SLACK_WEBHOOK_URL` | Slack notifications | Optional |

### Setting Up Secrets

```bash
# Add secrets via GitHub CLI
gh secret set SSH_PRIVATE_KEY --file ~/.ssh/id_rsa
gh secret set DATABASE_URL --body "postgresql://user:pass@host:5432/nova"
gh secret set JWT_SECRET --body "your-super-secret-jwt-key"
gh secret set ANTHROPIC_API_KEY --body "sk-ant-..."
```

## 🐳 Docker Images

Images are automatically built and pushed to GitHub Container Registry:

- `ghcr.io/corylawsonxmortgageai/liquid-logics-nova/api:latest`
- `ghcr.io/corylawsonxmortgageai/liquid-logics-nova/worker:latest`

## 🖥️ Server Setup

### Prerequisites on Production Server

1. **Install Docker & Docker Compose**
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
```

2. **Create Deployment Directory**
```bash
sudo mkdir -p /opt/liquid-logics-nova
sudo chown $USER:$USER /opt/liquid-logics-nova
cd /opt/liquid-logics-nova
```

3. **Create Environment File**
```bash
cat > .env.production << 'EOF'
DATABASE_URL=postgresql://postgres:your-password@db:5432/nova_intelligence
DB_PASSWORD=your-secure-password
DB_USER=postgres
DB_NAME=nova_intelligence
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=24h
ANTHROPIC_API_KEY=sk-ant-your-key
OPENAI_API_KEY=sk-your-key
ICE_MORTGAGE_API_KEY=your-key
REDFIN_API_KEY=your-key
OFAC_API_KEY=your-key
NMLS_API_KEY=your-key
ZAPIER_WEBHOOK_URL=https://hooks.zapier.com/...
EOF
```

4. **Add SSH Key for GitHub Actions**
```bash
mkdir -p ~/.ssh
echo "your-github-actions-public-key" >> ~/.ssh/authorized_keys
```

## 📊 Monitoring Deployment

### View Workflow Runs
```bash
# Via GitHub CLI
gh run list
gh run watch

# Via Web Interface
gh workflow view --web
```

### Manual Deployment
```bash
# Deploy to staging
./scripts/deploy.sh staging

# Deploy to production
./scripts/deploy.sh production $GITHUB_SHA
```

## 🔄 Rollback Procedure

If deployment fails, automatic rollback occurs. To manually rollback:

```bash
cd /opt/liquid-logics-nova
docker-compose -f docker/docker-compose.prod.yml down
docker-compose -f docker/docker-compose.prod.yml up -d --no-deps api worker
```

## 📝 Deployment Checklist

Before first automatic deployment:

- [ ] Server provisioned with Docker
- [ ] SSH keys configured
- [ ] GitHub secrets added
- [ ] DNS configured (liquidlogics.com → server IP)
- [ ] SSL certificates ready
- [ ] Firewall rules configured (ports 80, 443, 3000)
- [ ] Monitoring setup (optional but recommended)

## 🎯 Triggering Deployment

Automatic deployment triggers on:
1. Push to `main` or `master` branch
2. Merge of pull request to `main`

```bash
# Make changes
git add .
git commit -m "Fix: update fraud detection algorithm"
git push origin master

# Watch deployment
gh run watch
```

## 📈 Current Status

**Repository**: https://github.com/CoryLawsonxMortgageAI/liquid-logics-nova  
**Workflow**: CI/CD Pipeline - Automatic Deployment ✅ Active  
**Total Files**: 112  
**Last Commit**: Automatic deployment pipeline

---

## 🆘 Troubleshooting

### Deployment Fails
1. Check GitHub Actions logs: `gh run view`
2. Verify SSH keys are correct
3. Check server has Docker installed
4. Verify environment variables are set

### Health Checks Fail
1. SSH into server: `ssh user@host`
2. Check logs: `docker logs nova-api`
3. Verify database is running: `docker ps`
4. Check network connectivity: `curl localhost:3000/health`

---

**Questions? Contact**: support@liquidlogics.com
