import { Link } from 'react-router-dom';
import { withTrailingSlash } from '../lib/siteUrls.js';
import './fruitcardstyle.css';
import { slugify } from '../lib/slugify.js';
import FruitImage from './FruitImage.jsx';
import { GUESSER_PREVIEW_FRUIT_ID } from '../lib/fruitGuesser.js';

export default function FruitCard(props) {

    const Wrapper = props.clickable ? Link : 'div';
    const wrapperProps = props.clickable ? { to: withTrailingSlash(props.to || `/fruit/${slugify(props.name)}`) } : {};
    const about = props.about || '';
    const displayedAbout = about.length > 215
        ? `${about.slice(0, 212).trimEnd()}...`
        : about;

    return (
        <Wrapper
            {...wrapperProps}
            className={`fruitCard-wrapper ${props.clickable ? 'cardClickable' : ''}`}
        >
            <div className='info-wrapper'>
                <div>
                    {props.silhouette ? <span className="fruitSilhouetteFrame">
                        <FruitImage
                            fruit={props}
                            src={`/images/fruits/${GUESSER_PREVIEW_FRUIT_ID}.webp`}
                            loading="lazy"
                            className="fruitSilhouette"
                            alt="Generic Devil Fruit silhouette"
                        />
                    </span> : <FruitImage
                        fruit={props}
                        loading="lazy"
                        className="fruitImg"
                        alt={`${props.name} picture`}
                    />}
                    <h2 className='titleFruit'>{props.name}</h2>
                    {(props.japaneseName || props.romanizedName) && (
                        <div className='fruitNames' aria-label='Original fruit name'>
                            {props.japaneseName && <span lang='ja'>{props.japaneseName}</span>}
                            {props.romanizedName && <span>{props.romanizedName}</span>}
                        </div>
                    )}
                </div>

                <p className='aboutSection'>{displayedAbout}</p>

                <div className='fruitTags'>
                    <div>
                        <svg className='icons' width="100%" height="100%" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M3 20C5.33579 17.5226 8.50702 16 12 16C15.493 16 18.6642 17.5226 21 20M16.5 7.5C16.5 9.98528 14.4853 12 12 12C9.51472 12 7.5 9.98528 7.5 7.5C7.5 5.01472 9.51472 3 12 3C14.4853 3 16.5 5.01472 16.5 7.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p className='tag'>{props.user || (props.submittedBy ? `By ${props.submittedBy}` : props.submitedBy)}</p>
                    </div>
                    <div>
                        <svg className='icons' width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-name="Layer 1" viewBox="0 0 24 24"><path fill="none" stroke="#ffffff" strokeMiterlimit="10" strokeWidth="1.5" d="M17.47 13.75a8 8 0 0 1 .07 1 7.35 7.35 0 1 1-7.35-7.35 7.6 7.6 0 0 1 2.1.3" /><path fill="none" stroke="#ffffff" strokeMiterlimit="10" strokeWidth="1.5" d="M12 1.9a13.52 13.52 0 0 1 1.83 12.86c-2.72 7.34-5.23 7.17-5.23 7.17M20.29 1.9s2.76 2.75.92 5.51-5.51 1.83-5.51 1.83-.92-2.75.92-4.59c1.45-1.45 2.76-.92 3.67-2.75Z" /></svg>
                        <p className='tag'>{props.type}</p>
                    </div>
                    <div>
                        <svg className='icons' width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-name="Layer 1" viewBox="0 0 24 24"><path fill="none" stroke="#ffffff" strokeMiterlimit="10" strokeWidth="1.5" d="M7.997 15.999a3.54 3.54 0 0 1 .014 4.992l-5.006-5.006a3.54 3.54 0 0 1 5.006 0ZM23 1 8 16m-2.5 2.5L1 23m0-5 2-2m18.01-.002-5 5a3.54 3.54 0 0 1 .007-4.985 3.54 3.54 0 0 1 5.007 0ZM16 16 1 1m22 22-4.5-4.5M23 18l-2-2" /></svg>
                        <p className='tag' title="The site's own overall power estimate">Power {props.power ?? '—'}/100</p>
                    </div>
                </div>
            </div>

            {props.img?.fruit !== "noImg" && (
                <div className="userImgFrame">
                    <FruitImage fruit={props} kind="character" loading="lazy" className='userImg' alt={`${props.user || props.submitedBy || 'Unknown user'} picture`} />
                </div>
            )}

        </Wrapper>
    );
}
