// A person's page: who they are, following them, and their articles or
// those they favourited, ten to a page.
import { useState } from 'react'
import type { Profile as Person, User } from '../api/conduit'
import { call, useAsk } from '../api/call'
import { Link, go, useLocation } from '../route'
import { Refusal, avatar } from '../App'
import { List } from './Home'

export function Profile({ user, username, favorites }: { user: User | null; username: string; favorites: boolean }) {
  const [answer] = useAsk('profile', { username })
  if (answer === undefined) return null
  if (!answer.ok) return <div className="profile-page container page"><Refusal words={answer.refusal} /></div>
  return <Shown key={username} user={user} person={answer.value} favorites={favorites} />
}

function Shown({ user, person, favorites }: { user: User | null; person: Person; favorites: boolean }) {
  const url = useLocation()
  const page = parseInt(url.searchParams.get('page') ?? '1') || 1
  const [shown, setShown] = useState(person)
  const [refusal, setRefusal] = useState<string>()
  const home = `/profile/${encodeURIComponent(person.username)}`
  const mine = user?.username === person.username
  async function follow() {
    if (user === null) return go('/login')
    const answer = await call(shown.following ? 'unfollow' : 'follow', { username: shown.username })
    if (answer.ok) setShown(answer.value)
    else setRefusal(answer.refusal)
  }
  const [articles] = useAsk('articles', {
    tag: null, author: favorites ? null : person.username, favoritedBy: favorites ? person.username : null, page,
  })
  return (
    <div className="profile-page">
      <div className="user-info">
        <div className="container">
          <div className="row">
            <div className="col-xs-12 col-md-10 offset-md-1">
              <img src={avatar(shown.image)} className="user-img" />
              <h4>{shown.username}</h4>
              <p>{shown.bio}</p>
              <Refusal words={refusal} />
              {mine ? (
                <Link href="/settings" className="btn btn-sm btn-outline-secondary action-btn">
                  <i className="ion-gear-a"></i>&nbsp; Edit Profile Settings
                </Link>
              ) : (
                <button className="btn btn-sm btn-outline-secondary action-btn" onClick={follow}>
                  <i className="ion-plus-round"></i>&nbsp; {shown.following ? 'Unfollow' : 'Follow'} {shown.username}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="row">
          <div className="col-xs-12 col-md-10 offset-md-1">
            <div className="articles-toggle">
              <ul className="nav nav-pills outline-active">
                <li className="nav-item">
                  <Link className={`nav-link${favorites ? '' : ' active'}`} href={home}>My Articles</Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link${favorites ? ' active' : ''}`} href={`${home}/favorites`}>Favorited Articles</Link>
                </li>
              </ul>
            </div>
            <List answer={articles} user={user} page={page} here={p => `${home}${favorites ? '/favorites' : ''}?page=${p}`} />
          </div>
        </div>
      </div>
    </div>
  )
}
