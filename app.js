// ======================== 全局配置 ========================
const API_BASE_URL = 'http://localhost:3002';

// ======================== 工具函数 ========================
// 提取 YouTube 视频 ID
function extractYouTubeVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

// 提取 Bilibili 视频 ID
function extractBilibiliVideoId(url) {
  const bvMatch = url.match(/BV([a-zA-Z0-9]{10})/);
  if (bvMatch) return bvMatch[0];
  
  const avMatch = url.match(/av(\d+)/);
  if (avMatch) return avMatch[1];
  
  return null;
}

// ======================== 标签切换功能 ========================
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.querySelector(`.tab-btn[onclick="switchTab('${tabName}')"]`).classList.add('active');
  document.getElementById(`${tabName}-tab`).classList.add('active');
}

// ======================== YouTube 解析功能 ========================
async function parseYouTube() {
  const url = document.getElementById('youtube-url').value;
  const resultDiv = document.getElementById('youtube-result');
  
  if (!url) {
    resultDiv.innerHTML = '❌ 请输入YouTube链接';
    return;
  }
  
  resultDiv.innerHTML = '⏳ 正在解析中...';
  
  try {
    const videoId = extractYouTubeVideoId(url);
    if (!videoId) {
      resultDiv.innerHTML = '❌ 无法识别YouTube视频链接';
      return;
    }
    
    // 调用本地后端API，明确设置跨域模式
    const response = await fetch(`${API_BASE_URL}/api/youtube?url=${encodeURIComponent(url)}`, {
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.status === 'success') {
      const videoData = data.test_data;
      resultDiv.innerHTML = `
        <div class="video-info">
          <h3>✅ 解析成功！</h3>
          <p><strong>📺 标题:</strong> ${videoData.title}</p >
          <p><strong>👤 频道:</strong> ${videoData.channel}</p >
          <p><strong>🆔 视频ID:</strong> ${videoData.video_id}</p >
          <p><strong>👀 播放量:</strong> ${videoData.views}</p >
          <p><strong>👍 点赞:</strong> ${videoData.likes}</p >
          <p><strong>🕐 时长:</strong> ${videoData.duration}</p >
          <p><strong>📅 发布时间:</strong> ${new Date(videoData.published_at).toLocaleString()}</p >
          <p><strong>🔗 原始链接:</strong> <a href=" " target="_blank">点击查看</a ></p >
        </div>
      `;
    } else {
      resultDiv.innerHTML = `❌ 解析失败: ${data.error || '未知错误'}`;
    }
  } catch (error) {
    console.error('YouTube解析错误:', error);
    resultDiv.innerHTML = `❌ 解析失败: ${error.message}<br><small>请确保后端服务器已启动 (${API_BASE_URL})</small>`;
  }
}

// ======================== B站解析功能 ========================
async function parseBilibili() {
  const url = document.getElementById('bilibili-url').value;
  const resultDiv = document.getElementById('bilibili-result');
  
  if (!url) {
    resultDiv.innerHTML = '❌ 请输入B站链接';
    return;
  }
  
  resultDiv.innerHTML = '⏳ 正在解析中...';
  
  try {
    const bvid = extractBilibiliVideoId(url);
    if (!bvid) {
      resultDiv.innerHTML = '❌ 无法识别B站视频链接';
      return;
    }
    
    // 调用本地后端API，明确设置跨域模式
    const response = await fetch(`${API_BASE_URL}/api/bilibili?bv=${bvid}`, {
      mode: 'cors',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP错误: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.status === 'success') {
      const videoData = data.test_data;
      resultDiv.innerHTML = `
        <div class="video-info">
          <h3>✅ 解析成功！</h3>
          <p><strong>📺 标题:</strong> ${videoData.title}</p >
          <p><strong>👤 UP主:</strong> ${videoData.author}</p >
          <p><strong>🆔 视频ID:</strong> ${videoData.bvid}</p >
          <p><strong>👀 播放量:</strong> ${videoData.view_count}次</p >
          <p><strong>👍 点赞:</strong> ${videoData.like_count}个</p >
          <p><strong>🕐 时长:</strong> ${videoData.duration}</p >
          <p><strong>📅 创建时间:</strong> ${new Date(videoData.created_at).toLocaleString()}</p >
          <p><strong>🔗 原始链接:</strong> <a href="${url}" target="_blank">点击查看</a ></p >
        </div>
      `;
    } else {
      resultDiv.innerHTML = `❌ 解析失败: ${data.error || '未知错误'}`;
    }
  } catch (error) {
    console.error('B站解析错误:', error);
    resultDiv.innerHTML = `❌ 解析失败: ${error.message}<br><small>请确保后端服务器已启动 (${API_BASE_URL})</small>`;
  }
}

// ======================== GitHub 仓库获取 ========================
async function fetchGitHubRepos() {
  const username = document.getElementById('github-username').value;
  const sortBy = document.getElementById('github-sort').value;
  const resultDiv = document.getElementById('github-result');
  
  if (!username) {
    resultDiv.innerHTML = '❌ 请输入GitHub用户名';
    return;
  }
  
  resultDiv.innerHTML = '⏳ 正在获取仓库信息...';
  
  try {
    // 直接调用GitHub API（有跨域限制，需要后端代理时请使用本地API）
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=${sortBy}&per_page=10`);
    
    if (!response.ok) {
      throw new Error(`GitHub API错误: ${response.status}`);
    }
    
    const repos = await response.json();
    
    if (repos.length === 0) {
      resultDiv.innerHTML = '❌ 该用户没有公开仓库';
      return;
    }
    
    let html = `<h3>📦 ${username} 的仓库 (共${repos.length}个)</h3>`;
    html += `<div class="repos-list">`;
    
    repos.forEach((repo, index) => {
      html += `
        <div class="repo-item">
          <h4>${index + 1}. ${repo.name}</h4>
          <p>${repo.description || '<em>无描述</em>'}</p >
          <div class="repo-stats">
            <span class="stat-item">⭐ ${repo.stargazers_count}</span>
            <span class="stat-item">🍴 ${repo.forks_count}</span>
            <span class="stat-item">📁 ${repo.language || '未知'}</span>
            <span class="stat-item">🔄 ${new Date(repo.updated_at).toLocaleDateString()}</span>
          </div>
          <a href="${repo.html_url}" target="_blank" class="repo-link">查看仓库</a >
        </div>
      `;
    });
    
    html += `</div>`;
    resultDiv.innerHTML = html;
    
  } catch (error) {
    console.error('GitHub获取错误:', error);
    resultDiv.innerHTML = `❌ 获取失败: ${error.message}<br><small>可能是GitHub API限制，请稍后重试</small>`;
  }
}

// ======================== 页面加载完成后的初始化 ========================
document.addEventListener('DOMContentLoaded', function() {
  console.log('✅ 视频解析工具已加载');
  console.log(`🌐 后端API地址: ${API_BASE_URL}`);
  
  // 测试后端连接
  fetch(`${API_BASE_URL}/api/test`)
    .then(res => res.json())
    .then(data => console.log('✅ 后端连接测试:', data))
    .catch(err => console.warn('⚠️ 后端连接测试失败:', err));
  
  // 绑定按钮事件
  const parseYouTubeBtn = document.querySelector('#youtube-tab button[onclick="parseYouTube()"]');
  const parseBilibiliBtn = document.querySelector('#bilibili-tab button[onclick="parseBilibili()"]');
  const fetchGitHubBtn = document.querySelector('#github-tab button[onclick="fetchGitHubRepos()"]');
  
  if (parseYouTubeBtn) parseYouTubeBtn.onclick = parseYouTube;
  if (parseBilibiliBtn) parseBilibiliBtn.onclick = parseBilibili;
  if (fetchGitHubBtn) fetchGitHubBtn.onclick = fetchGitHubRepos;
});