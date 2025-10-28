'use strict';

(() => {

  function toggleCategory(index) {
    const category = document.getElementById(`category-${index}`);
    const icon = document.getElementById(`category-icon-${index}`);
    if (!category) {
      return;
    }

    const isOpen = category.classList.contains('show');
    if (isOpen) {
      category.classList.remove('show');
      if (icon) {
        icon.textContent = 'expand_more';
      }
    } else {
      category.classList.add('show');
      if (icon) {
        icon.textContent = 'expand_less';
      }
    }
  }

  function toggleEndpoint(catIndex, endpointIndex) {
    const endpoint = document.getElementById(
      `endpoint-${catIndex}-${endpointIndex}`
    );
    const icon = document.getElementById(
      `endpoint-icon-${catIndex}-${endpointIndex}`
    );
    if (!endpoint) {
      return;
    }

    const isOpen = endpoint.classList.contains('show');
    if (isOpen) {
      endpoint.classList.remove('show');
      if (icon) {
        icon.textContent = 'expand_more';
      }
    } else {
      endpoint.classList.add('show');
      if (icon) {
        icon.textContent = 'expand_less';
      }
    }
  }

  async function executeRequest(
    event,
    catIndex,
    endpointIndex,
    method,
    path,
    produces
  ) {
    event.preventDefault();
    const form = document.getElementById(`form-${catIndex}-${endpointIndex}`);
    const responseDiv = document.getElementById(
      `response-${catIndex}-${endpointIndex}`
    );
    const responseContent = document.getElementById(
      `response-content-${catIndex}-${endpointIndex}`
    );
    const clearButton = document.getElementById(
      `clear-${catIndex}-${endpointIndex}`
    );
    const fieldElements = Array.from(
      form.querySelectorAll('input, textarea, select')
    );
    const originalValues = new Map();
    fieldElements.forEach((field) => {
      const key = field.name || field.id;
      if (key) {
        originalValues.set(key, field.value);
      }
    });

    const formData = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of formData.entries()) {
      if (value) {
        params.append(key, value);
      }
    }

    const queryString = params.toString();
    const fullPath = queryString ? `${path}?${queryString}` : path;
    const fullUrl = window.location.origin + fullPath;

    responseDiv.classList.remove('hidden');
    responseContent.innerHTML = '<pre>loading...</pre>';

    try {
      const response = await fetch(fullPath);

      const contentType = response.headers.get('content-type');
      let responseData;

      if (contentType && contentType.includes('application/json')) {
        responseData = await response.json();
      } else if (contentType && contentType.startsWith('image/')) {
        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);
        responseContent.innerHTML = `<pre>Method: ${method}\nURL: ${fullUrl}\nStatus: ${response.status}\n\nImage response:</pre><img src="${imageUrl}" class="max-w-full h-auto rounded-md mt-3">`;
        clearButton.classList.remove('hidden');
        return;
      } else {
        responseData = await response.text();
      }

      let formattedResponse = `Method: ${method}\nURL: ${fullUrl}\nStatus: ${response.status}\n\n`;

      if (typeof responseData === 'object') {
        formattedResponse += JSON.stringify(responseData, null, 2);
      } else {
        formattedResponse += responseData;
      }

      responseContent.innerHTML = `<pre>${formattedResponse}</pre>`;
    } catch (error) {
      responseContent.innerHTML = `<pre>Error: ${error.message}</pre>`;
    } finally {
      fieldElements.forEach((field) => {
        const key = field.name || field.id;
        if (key && originalValues.has(key)) {
          field.value = originalValues.get(key);
        }
      });
      clearButton.classList.remove('hidden');
    }
  }

  function clearResponse(catIndex, endpointIndex) {
    const responseDiv = document.getElementById(
      `response-${catIndex}-${endpointIndex}`
    );
    const responseContent = document.getElementById(
      `response-content-${catIndex}-${endpointIndex}`
    );
    const clearButton = document.getElementById(
      `clear-${catIndex}-${endpointIndex}`
    );
    responseContent.innerHTML = '';
    responseDiv.classList.add('hidden');
    clearButton.classList.add('hidden');
  }

  async function loadApis() {
    const apiList = document.getElementById('apiList');
    if (!apiList) {
      return;
    }
    try {
      const response = await fetch('/assets/settings.json');
      const data = await response.json();

      let html = '';
      data.categories.forEach((category, catIndex) => {
        html += `
                <div class="category-group" data-category="${category.name}">
                    <div class="mb-4">
                        <div id="category-card-${catIndex}" class="bg-white border-2 border-gray-200 rounded-2xl overflow-hidden shadow-sm category-card">
                            <button onclick="toggleCategory(${catIndex})" class="w-full px-4 py-3 text-left flex items-center justify-between bg-white">
                                <h2 class="font-semibold text-gray-900 flex items-center">
                                    <span class="material-icons text-base mr-2 text-gray-500">folder</span>
                                    <span class="truncate max-w-xs text-[11px]">${category.name}</span>
                                    <span class="ml-2 text-[11px] text-gray-500 font-normal">(${category.items.length})</span>
                                </h2>
                                <span class="material-icons text-gray-500 text-base" id="category-icon-${catIndex}">expand_more</span>
                            </button>
                            
                            <div id="category-${catIndex}" class="category-content">`;

        category.items.forEach((item, endpointIndex) => {
          const method = 'GET';
          const pathParts = item.path.split('?');
          const path = pathParts[0];
          const queryParams = new URLSearchParams(pathParts[1] || '');

          const statusClasses = {
            ready: 'bg-green-500/20 text-green-400',
            update: 'bg-yellow-500/20 text-yellow-400',
            error: 'bg-red-500/20 text-red-400'
          };
          const statusClass = statusClasses[item.status] || 'bg-gray-600';

          html += `
                                <div class="border-t border-gray-200 api-item" 
                                     data-method="${method}"
                                     data-path="${path}"
                                     data-alias="${item.name}"
                                     data-description="${item.desc}"
                                     data-category="${category.name}">
                                    <button onclick="toggleEndpoint(${catIndex}, ${endpointIndex})" class="w-full px-4 py-3 text-left flex items-center justify-between bg-white">
                                        <div class="flex items-center min-w-0 flex-1 gap-2.5">
                                            <span class="inline-block px-2 py-0.5 text-[10px] font-bold text-white flex-shrink-0 bg-gray-900 rounded-lg">
                                                ${method}
                                            </span>
                                            <span class="text-[12px] font-medium text-gray-900" title="${path}">${path}</span>
                                        </div>
                                        <span class="material-icons flex-shrink-0 text-gray-400 text-base" id="endpoint-icon-${catIndex}-${endpointIndex}">expand_more</span>
                                    </button>
                                    
                                    <div id="endpoint-${catIndex}-${endpointIndex}" class="endpoint-content bg-white border-t border-gray-200">
                                        <div class="p-5">
                                        <div class="mb-4">
                                            <div class="text-gray-600 text-[11px]">${item.name}</div>
                                        </div>
                                        `;

          if (item.status === 'ready') {
            html += `
                                            <div>
                                                <div class="text-gray-900 font-bold text-[10px] mb-3 flex items-center">
                                                    <span class="material-icons text-xs mr-1.5">play_arrow</span>
                                                    TRY IT OUT
                                                </div>
                                                
                                                <div>
                                                    <form id="form-${catIndex}-${endpointIndex}" onsubmit="executeRequest(event, ${catIndex}, ${endpointIndex}, '${method}', '${path}', 'application/json')">
                                                        <div class="mb-5 space-y-3">`;

            if (item.params) {
              Object.keys(item.params).forEach((paramName) => {
                const isRequired =
                  !queryParams.has(paramName) || queryParams.get(paramName) === '';
                html += `<div>
                                            <label class="block text-[11px] font-semibold text-gray-900 mb-1">
                                                ${paramName} ${isRequired ? '<span class="text-red-500">*</span>' : ''}
                                            </label>
                                            <div class="text-[11px] text-gray-500 mb-1.5">${item.params[paramName]}</div>
                                            <input type="text" name="${paramName}" class="w-full px-3 py-1.5 border-2 border-gray-200 text-[11px] focus:outline-none focus:ring-1 focus:ring-gray-900/20 focus:border-gray-900/30 bg-white text-gray-700 placeholder:text-gray-400 rounded-lg" placeholder="Enter a value" ${isRequired ? 'required' : ''}>
                                          </div>`;
              });
            }

            html += `
                                                        </div>
                                                        <button type="submit" class="bg-gray-900 font-bold text-white px-4 py-1.5 text-[11px] rounded-lg">
                                                            Execute
                                                        </button>
                                                        <button type="button" id="clear-${catIndex}-${endpointIndex}" onclick="clearResponse(${catIndex}, ${endpointIndex})" class="hidden bg-gray-100 border-2 border-gray-200 font-semibold text-gray-700 px-4 py-1.5 text-[11px] ml-2 rounded-lg">
                                                            Clear
                                                        </button>
                                                    </form>
                                                </div>
                                                
                                                <!-- Response Section -->
                                                <div id="response-${catIndex}-${endpointIndex}" class="hidden mt-6">
                                                    <div class="text-gray-900 font-bold text-[11px] mb-2.5 flex items-center">
                                                        <span class="material-icons text-sm mr-1.5">code</span>
                                                        RESPONSE
                                                    </div>
                                                    <div class="bg-gray-900 text-white text-[10px] p-3.5 border-2 border-gray-200 rounded-xl">
                                                        <div class="max-h-80 overflow-auto" id="response-content-${catIndex}-${endpointIndex}"></div>
                                                    </div>
                                                </div>
                                                
                                                </div>`;
          } else {
            html += `
                                            <div class="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                                                <div class="flex items-center gap-2 text-red-600 text-[11px] font-semibold mb-1.5">
                                                    <span class="material-icons text-sm">warning</span>
                                                    This endpoint is currently unavailable.
                                                </div>
                                                <p class="text-red-500 text-[10px] leading-relaxed">Please check back later. Status: <span class="inline-flex items-center px-2 py-0.5 rounded-full ${statusClass} text-[10px] font-semibold uppercase tracking-wide">${item.status || 'unknown'}</span></p>
                                            </div>`;
          }

          html += `
                                        </div>
                                    </div>
                                </div>`;
        });

        html += `
                            </div>
                        </div>
                    </div>
                </div>`;
      });

      apiList.innerHTML = html;
    } catch (error) {
      apiList.innerHTML =
        '<p class="text-red-600 text-[11px]">Failed to load API data.</p>';
      console.error('Error loading API data:', error);
    }
  }

  async function loadNotifications() {
    const notificationsList = document.getElementById('notifications-list');
    const unreadCountBadge = document.getElementById('unread-count');
    if (!notificationsList || !unreadCountBadge) {
      return;
    }
    try {
      const response = await fetch('/notifications.json');
      const notifications = await response.json();

      notificationsList.innerHTML = '';
      let unreadCount = 0;

      notifications.sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );

      if (notifications.length === 0) {
        const emptyState = document.createElement('p');
        emptyState.className = 'text-gray-500 text-[11px] text-center py-4';
        emptyState.textContent = 'You are all caught up.';
        notificationsList.appendChild(emptyState);
      } else {
        notifications.forEach((notif, index) => {
          if (!notif.read) {
            unreadCount += 1;
          }
          const notifElement = document.createElement('div');
          notifElement.className = `bg-white border-2 border-gray-200 rounded-xl p-3 text-[11px] shadow-sm ${
            notif.read ? 'opacity-60' : ''
          }`;
          notifElement.innerHTML = `
                        <div class="flex justify-between items-start">
                            <div class="flex-1">
                                <p class="font-bold text-gray-900 mb-1 text-[11px]">${notif.title}</p>
                                <p class="text-gray-600 text-[11px]">${notif.message}</p>
                            </div>
                            <div class="flex items-center ml-2.5 flex-shrink-0">
                                ${
                                  !notif.read
                                    ? '<div class="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5" title="Unread"></div>'
                                    : ''
                                }
                                <span class="text-gray-500 text-[11px]">${new Date(
                                  notif.date
                                ).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}</span>
                            </div>
                        </div>
                    `;
          notificationsList.appendChild(notifElement);
        });
      }

      if (unreadCount > 0) {
        unreadCountBadge.textContent = `${unreadCount} Notification`;
        unreadCountBadge.classList.remove('hidden');
      }
    } catch (error) {
      notificationsList.innerHTML =
        '<p class="text-red-600 text-[11px]">Failed to load notifications.</p>';
      console.error('Error loading notifications:', error);
    }
  }

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const searchTerm = this.value.toLowerCase();
      const apiItems = document.querySelectorAll('.api-item');
      const categories = document.querySelectorAll('.category-group');
      const noResults = document.getElementById('noResults');
      let visibleCount = 0;

      apiItems.forEach((item) => {
        const path = item.dataset.path.toLowerCase();
        const alias = item.dataset.alias.toLowerCase();
        const description = item.dataset.description.toLowerCase();

        if (
          path.includes(searchTerm) ||
          alias.includes(searchTerm) ||
          description.includes(searchTerm)
        ) {
          item.style.display = '';
          visibleCount += 1;
        } else {
          item.style.display = 'none';
        }
      });

      categories.forEach((category) => {
        const visibleItems = category.querySelectorAll(
          '.api-item:not([style*="display: none"])'
        );
        if (visibleItems.length > 0) {
          category.style.display = '';
          if (searchTerm) {
            const categoryContent = category.querySelector('.category-content');
            if (categoryContent && !categoryContent.classList.contains('show')) {
              categoryContent.classList.add('show');
              const icon = category.querySelector('[id^="category-icon-"]');
              if (icon) {
                icon.textContent = 'expand_less';
              }
            }
          }
        } else {
          category.style.display = 'none';
        }
      });

      if (visibleCount === 0) {
        noResults.style.display = 'block';
      } else {
        noResults.style.display = 'none';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadApis();
    loadNotifications();
    sessionStorage.setItem('hasVisitedDocs', 'true');
  });

  window.toggleCategory = toggleCategory;
  window.toggleEndpoint = toggleEndpoint;
  window.executeRequest = executeRequest;
  window.clearResponse = clearResponse;
})();
