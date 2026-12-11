// One article: what it says, its author's Edit and Delete, shown where
// the server's answer says the reader may (canEdit), and its comments.
// The body is shown as text, a paragraph for each blank line: markdown
// is not rendered.
import { useState, type FormEvent } from 'react'
import type { Comment, User } from '../api/conduit'
import { call, useAsk } from '../api/call'
import { Link, go } from '../route'
import { Refusal, avatar, profileHref } from '../App'

export function ArticlePage({ user, slug }: { user: User | null; slug: string }) {
  const [answer, again] = useAsk('article', { slug })
  const [refusal, setRefusal] = useState<string>()
  if (answer === undefined) return null
  if (!answer.ok) return <div className="article-page container page"><Refusal words={answer.refusal} /></div>
  const article = answer.value
  async function remove() {
    const done = await call('deleteArticle', { slug })
    if (done.ok) go('/')
    else setRefusal(done.refusal)
  }
  async function favourite() {
    if (user === null) return go('/login')
    const done = await call(article.favorited ? 'unfavorite' : 'favorite', { slug })
    if (done.ok) again()
    else setRefusal(done.refusal)
  }
  const author = profileHref(article.author.username)
  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>
          <div className="article-meta">
            <Link href={author}><img src={avatar(article.author.image)} /></Link>
            <div className="info">
              <Link href={author} className="author">{article.author.username}</Link>
              <span className="date">{article.createdAt}</span>
            </div>
            {article.canEdit ? (
              <>
                <Link className="btn btn-sm btn-outline-secondary" href={`/editor/${slug}`}><i className="ion-edit"></i> Edit Article</Link>
                <button className="btn btn-sm btn-outline-danger" onClick={remove}><i className="ion-trash-a"></i> Delete Article</button>
              </>
            ) : (
              <button className={`btn btn-sm ${article.favorited ? 'btn-primary' : 'btn-outline-primary'}`} onClick={favourite}>
                <i className="ion-heart"></i>&nbsp; {article.favorited ? 'Unfavorite' : 'Favorite'} Article <span className="counter">({article.favoritesCount})</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="container page">
        <Refusal words={refusal} />
        <div className="row article-content">
          <div className="col-md-12">
            {article.body.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            <ul className="tag-list">
              {article.tagList.map(t => <li key={t} className="tag-default tag-pill tag-outline">{t}</li>)}
            </ul>
          </div>
        </div>
        <hr />
        <Comments user={user} slug={slug} />
      </div>
    </div>
  )
}

// The comments, oldest first, with the form for a reader to add one;
// a comment's author is offered its delete where the answer says so.
function Comments({ user, slug }: { user: User | null; slug: string }) {
  const [answer, again] = useAsk('comments', { slug })
  const [refusal, setRefusal] = useState<string>()
  async function post(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const done = await call('addComment', { slug, body: String(new FormData(form).get('body') ?? '') })
    if (!done.ok) return setRefusal(done.refusal)
    setRefusal(undefined)
    form.reset()
    again()
  }
  async function remove(comment: Comment) {
    const done = await call('deleteComment', { id: comment.id })
    if (done.ok) again()
    else setRefusal(done.refusal)
  }
  return (
    <div className="row">
      <div className="col-xs-12 col-md-8 offset-md-2">
        <Refusal words={refusal} />
        {user === null ? (
          <p><Link href="/login">Sign in</Link> or <Link href="/register">sign up</Link> to add comments on this article.</p>
        ) : (
          <form className="card comment-form" onSubmit={post}>
            <div className="card-block">
              <textarea className="form-control" name="body" placeholder="Write a comment..." rows={3} />
            </div>
            <div className="card-footer">
              <img src={avatar(user.image)} className="comment-author-img" />
              <button className="btn btn-sm btn-primary" type="submit">Post Comment</button>
            </div>
          </form>
        )}
        {answer?.ok && answer.value.map(c => (
          <div className="card" key={c.id}>
            <div className="card-block">
              <p className="card-text">{c.body}</p>
            </div>
            <div className="card-footer">
              <Link href={profileHref(c.author.username)} className="comment-author">
                <img src={avatar(c.author.image)} className="comment-author-img" />
              </Link>
              &nbsp;
              <Link href={profileHref(c.author.username)} className="comment-author">{c.author.username}</Link>
              <span className="date-posted">{c.createdAt}</span>
              {c.canDelete && (
                <span className="mod-options" onClick={() => remove(c)}>
                  <i className="ion-trash-a" title="Delete">×</i>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
