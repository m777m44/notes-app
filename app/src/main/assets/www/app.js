'use strict';

/**
 * HEROES AGENTS Auto-Perfect Specialist
 * Task Manager Module with Error Boundaries, Web Audio API, and LocalStorage Persistence
 */

const TaskManager = (function() {
  const STORAGE_KEY = 'heroes_todos_v2';
  
  let audioCtx = null;
  let muted = false;
  let tasks = [];

  // DOM Elements Cache
  const dom = {};

  /**
   * Safe initialization with try/catch boundaries
   */
  function init() {
    try {
      cacheDOM();
      loadTasks();
      bindEvents();
      initAudio();
      render();
    } catch (error) {
      console.error('Critical initialization error:', error);
      showFallbackError();
    }
  }

  function cacheDOM() {
    dom.taskInput = document.getElementById('taskInput');
    dom.addBtn = document.getElementById('addBtn');
    dom.taskList = document.getElementById('taskList');
    dom.emptyState = document.getElementById('emptyState');
    dom.countEl = document.getElementById('count');
    dom.btnMute = document.getElementById('btnMute');

    if (!dom.taskInput || !dom.addBtn || !dom.taskList || !dom.emptyState || !dom.countEl || !dom.btnMute) {
      throw new Error('عناصر واجهة المستخدم ناقصة في index.html');
    }
  }

  function loadTasks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      tasks = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(tasks)) {
        tasks = [];
      }
    } catch (error) {
      console.warn('LocalStorage parse error, resetting tasks:', error);
      tasks = [];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error('Failed to clear corrupted localStorage:', e);
      }
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      updateCount();
    } catch (error) {
      console.error('LocalStorage save error:', error);
      alert('تعذر حفظ المهام. قد تكون مساحة التخزين ممتلئة.');
    }
  }

  function initAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          audioCtx = new AC();
        }
      }
    } catch (error) {
      console.warn('Web Audio API not supported or blocked:', error);
      audioCtx = null;
    }
  }

  function playTone(type, freq, duration) {
    if (muted || !audioCtx) return;
    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (error) {
      console.warn('Audio playback error:', error);
    }
  }

  function sfxClick() { playTone('square', 620, 0.07); }
  function sfxAdd() { 
    playTone('sine', 880, 0.09); 
    setTimeout(() => playTone('sine', 1100, 0.09), 50);
  }
  function sfxDelete() { playTone('sawtooth', 120, 0.16); }
  function sfxToggle() { playTone('triangle', 840, 0.06); }

  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function updateCount() {
    try {
      const label = tasks.length === 1 ? ' مهمة' : ' مهام';
      dom.countEl.textContent = tasks.length + label;
    } catch (error) {
      console.error('Count update error:', error);
    }
  }

  function render() {
    try {
      dom.taskList.innerHTML = '';

      if (tasks.length === 0) {
        dom.emptyState.classList.add('show');
      } else {
        dom.emptyState.classList.remove('show');
      }

      tasks.forEach((t, i) => {
        const li = document.createElement('li');
        li.className = 'task-item' + (t.done ? ' completed' : '');
        li.setAttribute('role', 'listitem');

        li.innerHTML =
          '<input type="checkbox" ' +
          (t.done ? 'checked' : '') +
          ' aria-label="تحديد المهمة كمكتملة" data-index="' + i + '">' +
          '<span class="task-text">' + escapeHtml(t.text) + '</span>' +
          '<button class="del" data-index="' + i + '" aria-label="حذف المهمة" type="button">×</button>';

        const cb = li.querySelector('input[type="checkbox"]');
        cb.addEventListener('change', function() {
          try {
            sfxToggle();
            t.done = this.checked;
            saveTasks();
            render();
          } catch (error) {
            console.error('Task toggle error:', error);
          }
        });

        const del = li.querySelector('button.del');
        del.addEventListener('click', function(e) {
          try {
            e.stopPropagation();
            sfxDelete();
            li.classList.add('removing');
            li.addEventListener('animationend', () => {
              tasks.splice(i, 1);
              saveTasks();
              render();
            }, { once: true });
          } catch (error) {
            console.error('Task deletion error:', error);
            tasks.splice(i, 1);
            saveTasks();
            render();
          }
        });

        dom.taskList.appendChild(li);
      });
    } catch (error) {
      console.error('Render error:', error);
      dom.taskList.innerHTML = '<li class="empty show">حدث خطأ في عرض المهام</li>';
    }
  }

  function addTask() {
    try {
      const val = dom.taskInput.value.trim();
      if (!val) return;

      sfxAdd();
      tasks.unshift({ text: val, done: false, createdAt: Date.now() });
      dom.taskInput.value = '';
      saveTasks();
      render();
    } catch (error) {
      console.error('Add task error:', error);
    }
  }

  function toggleMute() {
    try {
      muted = !muted;
      dom.btnMute.textContent = muted ? '🔇' : '🔊';
      dom.btnMute.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت');
      if (!muted) {
        initAudio();
        sfxClick();
      }
    } catch (error) {
      console.error('Mute toggle error:', error);
    }
  }

  function bindEvents() {
    dom.addBtn.addEventListener('click', addTask);
    dom.taskInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
      }
    });
    dom.btnMute.addEventListener('click', toggleMute);
  }

  function showFallbackError() {
    document.body.innerHTML = '<div style="padding:20px;color:#f87171;text-align:center;">عذراً، حدث خطأ فادح في تحميل التطبيق. يرجى إعادة التشغيل.</div>';
  }

  return { init };
})();

// Global Error Boundary for Runtime Protection
window.addEventListener('error', function(event) {
  console.error('Global uncaught error:', event.error);
  event.preventDefault();
});

window.addEventListener('unhandledrejection', function(event) {
  console.error('Unhandled promise rejection:', event.reason);
  event.preventDefault();
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', TaskManager.init);
} else {
  TaskManager.init();
}