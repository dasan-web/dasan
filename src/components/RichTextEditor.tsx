'use client';

import { useEffect, useRef } from 'react';
import { sanitizeHtml } from '@/lib/sanitize';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder = '본문 내용을 입력해 주세요.' }: RichTextEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<any>(null);
  const isUpdatingRef = useRef<boolean>(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current || quillRef.current) return;

    let cancelled = false;

    // Reuse existing Quill snow stylesheet if already loaded
    let link = document.querySelector<HTMLLinkElement>('link[data-dasan-quill-css="1"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/quill@2/dist/quill.snow.css';
      link.dataset.dasanQuillCss = '1';
      document.head.appendChild(link);
    }

    // Import Quill dynamically with unmount cancellation guard (prevents StrictMode duplicate toolbars)
    import('quill').then((QuillModule) => {
      if (cancelled || !containerRef.current || quillRef.current) return;
      const Quill = QuillModule.default;

      // Clear any stale Quill toolbar/container DOM before mounting
      const host = containerRef.current;
      const prevSibling = host.previousElementSibling;
      if (prevSibling && prevSibling.classList.contains('ql-toolbar')) {
        prevSibling.remove();
      }
      host.innerHTML = '';

      // Register custom fonts
      const Font = Quill.import('formats/font') as any;
      Font.whitelist = [
        'notosanskr',
        'nanumgothic',
        'nanummyeongjo',
        'gowunbatang',
        'gowundodum',
        'blackhansans',
        'jua',
        'nanumpenscript'
      ];
      Quill.register(Font, true);

      const q = new Quill(containerRef.current, {
        theme: 'snow',
        placeholder,
        modules: {
          toolbar: [
            [{ font: [
              'notosanskr',
              'nanumgothic',
              'nanummyeongjo',
              'gowunbatang',
              'gowundodum',
              'blackhansans',
              'jua',
              'nanumpenscript'
            ] }],
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ align: [] }],
            [{ color: [] }, { background: [] }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'clean'],
          ],
        },
      });

      // 클립보드 붙여넣기 시 외부 배경색 및 텍스트 색상 속성 제거
      q.clipboard.addMatcher(Node.ELEMENT_NODE, (node: any, delta: any) => {
        delta.ops.forEach((op: any) => {
          if (op.attributes) {
            delete op.attributes.background;
            delete op.attributes.color;
          }
        });
        return delta;
      });

      quillRef.current = q;

      // Set initial content
      if (value) {
        let htmlToPaste = value;
        if (!value.includes('<p') && !value.includes('<br') && !value.includes('<h')) {
          let htmlLines: string[] = [];
          let inList = false;

          value.split('\n').forEach(line => {
            const trimmed = line.trim();
            if (!trimmed) {
              if (inList) { htmlLines.push('</ul>'); inList = false; }
              htmlLines.push('<p><br></p>');
              return;
            }
            
            // Remove 1., 2. prefix
            let text = trimmed.replace(/^[1-9]\.\s/, '');
            
            if (text.includes('다산(茶山)의 정신으로') || text.includes('신뢰와 혁신으로') || text.includes('4대 경영 철학') || text.includes('CEO 메시지')) {
              if (inList) { htmlLines.push('</ul>'); inList = false; }
              htmlLines.push(`<h4><strong>${text}</strong></h4>`);
            } else if (text.startsWith('•') || text.startsWith('-') || text.startsWith('·')) {
              if (!inList) { htmlLines.push('<ul>'); inList = true; }
              let content = text.substring(1).trim();
              const splitIdx = content.indexOf(':');
              if (splitIdx !== -1 && splitIdx < 15) {
                const title = content.substring(0, splitIdx).trim();
                const desc = content.substring(splitIdx + 1).trim();
                htmlLines.push(`<li><strong>${title}</strong> : ${desc}</li>`);
              } else {
                htmlLines.push(`<li>${content}</li>`);
              }
            } else {
              if (inList) { htmlLines.push('</ul>'); inList = false; }
              htmlLines.push(`<p>${text}</p>`);
            }
          });
          if (inList) htmlLines.push('</ul>');
          htmlToPaste = htmlLines.join('');
        }
        q.clipboard.dangerouslyPasteHTML(sanitizeHtml(htmlToPaste));
      }

      // Handle text change via latest onChange ref (avoids stale closure)
      q.on('text-change', () => {
        if (isUpdatingRef.current) return;
        const html = containerRef.current?.querySelector('.ql-editor')?.innerHTML || '';

        if (html === '<p><br></p>') {
          onChangeRef.current('');
        } else {
          onChangeRef.current(html);
        }
      });
    });

    return () => {
      cancelled = true;
      quillRef.current = null;
      if (containerRef.current) {
        const prevSibling = containerRef.current.previousElementSibling;
        if (prevSibling && prevSibling.classList.contains('ql-toolbar')) {
          prevSibling.remove();
        }
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  // Update editor content when external value changes (e.g. from modal open, clear)
  useEffect(() => {
    if (quillRef.current) {
      const currentHTML = containerRef.current?.querySelector('.ql-editor')?.innerHTML || '';
      // Only update if the value is structurally different and we are not currently typing
      if (value !== currentHTML) {
        isUpdatingRef.current = true;
        
        // Clear editor if value is empty
        if (!value || value === '<p><br></p>') {
          quillRef.current.setText('');
        } else {
          let htmlToPaste = value;
          // Convert plain text newlines to HTML paragraphs if no HTML tags are present
          if (value && !value.includes('<p') && !value.includes('<br') && !value.includes('<h')) {
            let htmlLines: string[] = [];
            let inList = false;
  
            value.split('\n').forEach(line => {
              const trimmed = line.trim();
              if (!trimmed) {
                if (inList) { htmlLines.push('</ul>'); inList = false; }
                htmlLines.push('<p><br></p>');
                return;
              }
              
              let text = trimmed.replace(/^[1-9]\.\s/, '');
              
              if (text.includes('다산(茶山)의 정신으로') || text.includes('신뢰와 혁신으로') || text.includes('4대 경영 철학') || text.includes('CEO 메시지')) {
                if (inList) { htmlLines.push('</ul>'); inList = false; }
                htmlLines.push(`<h4><strong>${text}</strong></h4>`);
              } else if (text.startsWith('•') || text.startsWith('-') || text.startsWith('·')) {
                if (!inList) { htmlLines.push('<ul>'); inList = true; }
                let content = text.substring(1).trim();
                const splitIdx = content.indexOf(':');
                if (splitIdx !== -1 && splitIdx < 15) {
                  const title = content.substring(0, splitIdx).trim();
                  const desc = content.substring(splitIdx + 1).trim();
                  htmlLines.push(`<li><strong>${title}</strong> : ${desc}</li>`);
                } else {
                  htmlLines.push(`<li>${content}</li>`);
                }
              } else {
                if (inList) { htmlLines.push('</ul>'); inList = false; }
                htmlLines.push(`<p>${text}</p>`);
              }
            });
            if (inList) htmlLines.push('</ul>');
            htmlToPaste = htmlLines.join('');
          }
          quillRef.current.clipboard.dangerouslyPasteHTML(sanitizeHtml(htmlToPaste));
        }
        
        isUpdatingRef.current = false;
      }
    }
  }, [value]);

  return (
    <div className="bg-[#0b1329] border border-white/10 rounded-xl overflow-hidden text-sm ql-dark-editor">
      <style jsx global>{`
        /* Dark Theme Styling for Quill Rich Text Editor */
        .ql-dark-editor .ql-toolbar {
          background-color: #0d1630 !important;
          border-color: rgba(255, 255, 255, 0.1) !important;
          border-top-left-radius: 12px;
          border-top-right-radius: 12px;
        }
        .ql-dark-editor .ql-container {
          background-color: #070b19 !important;
          border-color: rgba(255, 255, 255, 0.1) !important;
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
        }
        .ql-dark-editor .ql-editor {
          color: #f3f4f6 !important;
          font-family: inherit;
        }
        .ql-dark-editor .ql-editor p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
        }
        .ql-dark-editor .ql-editor p:last-child {
          margin-bottom: 0;
        }
        .ql-dark-editor .ql-editor h3, .ql-dark-editor .ql-editor h4 {
          margin-top: 2rem;
          margin-bottom: 0.75rem;
        }
        .ql-dark-editor .ql-editor li {
          margin-bottom: 0.75rem;
          line-height: 1.8;
        }
        .ql-dark-editor .ql-editor.ql-blank::before {
          color: rgba(255, 255, 255, 0.35) !important;
        }
        /* Toolbar controls white color adaptation */
        .ql-dark-editor .ql-stroke {
          stroke: #9ca3af !important;
        }
        .ql-dark-editor .ql-fill {
          fill: #9ca3af !important;
        }
        .ql-dark-editor .ql-picker {
          color: #9ca3af !important;
        }
        .ql-dark-editor .ql-picker-options {
          background-color: #0d1630 !important;
          border-color: rgba(255, 255, 255, 0.1) !important;
        }
        .ql-dark-editor .ql-picker-item:hover,
        .ql-dark-editor .ql-picker-label:hover {
          color: #10b981 !important;
        }
        .ql-dark-editor .ql-picker-item:hover .ql-stroke,
        .ql-dark-editor .ql-picker-label:hover .ql-stroke {
          stroke: #10b981 !important;
        }
        .ql-dark-editor .ql-picker-item:hover .ql-fill,
        .ql-dark-editor .ql-picker-label:hover .ql-fill {
          fill: #10b981 !important;
        }
      `}</style>
      <div ref={containerRef} style={{ minHeight: '220px' }} />
    </div>
  );
}
