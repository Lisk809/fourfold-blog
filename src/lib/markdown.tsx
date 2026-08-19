import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Markdown 渲染（react-markdown + remark-gfm）：
 * 默认不渲染原始 HTML（无 XSS 风险），支持粗体/斜体/行内代码/链接/删除线/列表/引用/表格/表情图片。
 * 样式由外层 .md-rich 容器控制（皮肤变量驱动）。
 */
export function MarkdownContent({ text }: { text: string }) {
  return (
    <div className="md-rich">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 外链新窗口打开
          a: ({ href, children }) => {
            const external = typeof href === 'string' && /^https?:\/\//.test(href);
            return (
              <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                {children}
              </a>
            );
          },
          // 表情图片：限制尺寸、内联显示
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt || '表情'}
              loading="lazy"
              className="inline-block h-16 w-auto max-w-full rounded-md align-middle"
            />
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}
