import { ArrowLeftIcon } from '../components/Icons';
import { paths } from '../hooks/useHashRoute';

export function NotFoundPage() {
  return (
    <div className="page page--notfound">
      <div className="notfound-card">
        <p className="eyebrow">404 · 词串串走丢了</p>
        <h1>没有找到这条词串</h1>
        <p>链接可能写错了。回到首页，从熟悉的那条发音链重新开始吧。</p>
        <a className="button button--primary" href={paths.home}>
          <ArrowLeftIcon size={18} />
          返回首页
        </a>
      </div>
    </div>
  );
}
