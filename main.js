/* 
    Widget to create a naughty and nice list based on subs, bits, and cash donations.

    Self Subs:
        1. Nice if the name has an even number of letters
        2. Nice if the name starts with A–M
        3. Nice if the name has more vowels than consonants
        4. Nice if the name contains a number

    Gifted Subs:
        1. Nice if the number is odd
        2. Nice if the digit sum divides by 3
        3. Nice if the number is under 10
        4. Nice if the number has no repeating digits

    Bits:
        1. Nice if the digit sum is even
        2. Nice if the digit sum is over 7
        3. Nice if the amount ends in 0 or 5
        4. Nice if the last digit is bigger than the first digit
    
    Cash:
        1. Nice if the digit sum is under 6
        2. Nice if the amount is even
        3. Nice if the amount contains a 7
        4. Nice if the first digit is bigger than the last digit
*/

let naughtyList = {};
let naughtyListStorageKey;
let currentNaughtyListColor = "red";
let currentNiceListColor = "green";
let persistTimer;

const SCROLL_PAUSE_MS = 10000;
const SCROLL_PX_PER_SEC = 30;
const SCROLL_MIN_ITEMS = 5;

const MODERATOR = 'moderator';
const LEAD_MODERATOR = 'lead_moderator';
const BROADCASTER = 'broadcaster';
const BOT = 'bot-badge';

const listScrollState = new WeakMap();

const commands = ["!resetSantaLists"];

const RELAY_SUPER_CHAT =
    /^\[\s*youtube\s*:\s*@?([^\]]+?)\s*\]\s*super\s*(chat|sticker)\s*[-–—]\s*([\d][\d.,]*)\s*([a-z]{3})\s*(?::\s*([\s\S]*))?$/i;

function log(...args) {
    console.log('[naughty-nice]', ...args);
}

function isPrivileged(data) {
    const badges = data?.badges;

    //log("badges", data.badges)

    if (Array.isArray(badges) === false) {
        return false;
    }

    //if there is at least one entry in the higher
    //level badges array then the user is privileged
    return badges.some(b => b.type === BROADCASTER || b.type === MODERATOR || b.type === LEAD_MODERATOR);
}

function saveList() {
    clearTimeout(persistTimer);

    persistTimer = setTimeout(() => {
        if (typeof SE_API === 'undefined' || !SE_API.store) return;
        SE_API.store.set(naughtyListStorageKey, naughtyList)
            .catch?.(err => log('store.set failed', err));
    }, 800);
};

function parseSuperChat(text) {
    if (typeof text !== 'string') return null;

    const m = RELAY_SUPER_CHAT.exec(text.trim());
    if (!m) return null;

    const amount = parseAmount(m[3]);
    if (!amount) {
        log('Super Chat line had an unreadable amount:', text);
        return null;
    }

    return {
        kind: m[2].toLowerCase() === 'sticker' ? 'sticker' : 'chat',
        amount,
        user: m[1]
    };
}

/**
 * Reads a number written in either convention: "1,234.56" or "1.234,56".
 * Whichever separator comes last is the decimal point.
 */
function parseAmount(raw) {
    let s = String(raw).replace(/\s/g, '');
    const comma = s.lastIndexOf(',');
    const dot = s.lastIndexOf('.');

    if (comma > -1 && dot > -1) {
        s = comma > dot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    } else if (comma > -1) {
        // Two or fewer trailing digits means it is a decimal comma, not a group separator.
        s = s.length - comma - 1 <= 2 ? s.replace(',', '.') : s.replace(/,/g, '');
    }

    const value = Number(s);
    return Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Drops the decimal point and thousands separators, treating the remaining
 * digits as one whole number: 12.34 -> 1234, 12,340.22 -> 1234022.
 */
function stripSeparators(amount) {
    const digits = String(amount).replace(/\D/g, '');
    return digits === '' ? null : Number(digits);
}

function hasRepeatingDigits(n) {
    const digits = Math.abs(n).toString().split('');
    return new Set(digits).size !== digits.length;
}

function sumDigits(n) {
    let sum = 0;
    let num = Math.abs(Math.trunc(n)); // handle negative numbers

    while (num > 0) {
        sum += num % 10; // take the last digit
        num = Math.floor(num / 10); // drop the last digit
    }

    return sum;
}

function startsWithEarlyLetter(name) {
    if (typeof name !== 'string') return false;

    const first = name.trim().charAt(0).toLowerCase();
    return first >= 'a' && first <= 'm';
}

function lengthIsEven(name) {
    if (typeof name !== 'string') return false;
    const letters = name.replace(/[^a-z]/gi, '');
    return letters.length > 0 && letters.length % 2 === 0;
}

function hasMoreVowelsThanConsonants(name) {
    if (typeof name !== 'string') return false;

    const cleaned = name
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();

    let vowels = 0;
    let consonants = 0;

    for (const ch of cleaned) {
        if (ch >= 'a' && ch <= 'z') {
            if ('aeiou'.includes(ch)) vowels++;
            else consonants++;
        }
    }

    return vowels > consonants;
}

function nameContainsNumber(name) {
    if (typeof name !== 'string') return false;
    return /\d/.test(name);
}

function lastDigitBiggerThanFirst(n) {
    let num = Math.abs(Math.trunc(n));

    const last = num % 10;
    let first = num;
    while (first >= 10) first = Math.floor(first / 10);

    return last > first;
}

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function amountContainsSeven(amount) {
    return String(amount).includes('7');
}

function firstDigitLargerThanLast(n) {
    let num = Math.abs(Math.trunc(n));

    const last = num % 10;
    let first = num;
    while (first >= 10) first = Math.floor(first / 10);

    return first > last;
}

function areBitsNice(selection, amount) {
    let nice = false;
    let whole = stripSeparators(amount);

    if (selection === 1) {
        nice = (sumDigits(whole) % 2 === 0);
    } else if (selection === 2) {
        nice = (sumDigits(whole) > 7);
    } else if (selection === 3) {
        nice = (whole % 5 === 0);
    } else {
        nice = lastDigitBiggerThanFirst(whole);
    }

    return nice;
}

function isMoneyNice(selection, amount) {
    const whole = stripSeparators(amount);
    if (whole === null) return false;

    let nice = false;

    if (selection === 1) {
        nice = (sumDigits(whole) < 6);
    } else if (selection === 2) {
        nice = (whole % 2 === 0);
    } else if (selection === 3) {
        nice = amountContainsSeven(whole);
    } else {
        nice = firstDigitLargerThanLast(whole);
    }

    return nice;
}


function redrawLists() {
    let naughtyListLocation = document.querySelector("#naughty-list");
    let niceListLocation = document.querySelector("#nice-list");

    drawLists(naughtyListLocation, niceListLocation);
}

function stopListScroll(listEl) {
    const state = listScrollState.get(listEl);
    if (!state) return;

    if (state.timeoutId !== null) clearTimeout(state.timeoutId);
    if (state.frameId !== null) cancelAnimationFrame(state.frameId);

    listScrollState.delete(listEl);
}

function startListScrollCycle(listEl) {
    stopListScroll(listEl);

    if (listEl.children.length <= SCROLL_MIN_ITEMS) return;
    if (listEl.scrollHeight <= listEl.clientHeight) return;

    const state = { timeoutId: null, frameId: null };
    listScrollState.set(listEl, state);

    function schedulePause() {
        state.timeoutId = setTimeout(beginScroll, SCROLL_PAUSE_MS);
    }

    function beginScroll() {
        state.timeoutId = null;
        let last = null;

        // The ul and its li children share offsetParent (#naughty-div /
        // #nice-div are position: fixed), so the offsetTop of the first
        // duplicated item is the exact height of one copy of the list.
        const wrapAt = listEl.children[listEl.children.length / 2].offsetTop - listEl.offsetTop;

        function scrollStep(now) {
            if (!listEl.isConnected) {
                listScrollState.delete(listEl);
                return;
            }

            if (last === null) last = now;
            const elapsed = Math.min(now - last, 100);
            last = now;

            listEl.scrollTop += SCROLL_PX_PER_SEC * (elapsed / 1000);

            if (wrapAt > 0) {
                if (listEl.scrollTop >= wrapAt) {
                    listEl.scrollTop -= wrapAt;
                    schedulePause();
                    return;
                }
            } else if (listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight) {
                listEl.scrollTop = 0;
                schedulePause();
                return;
            }

            state.frameId = requestAnimationFrame(scrollStep);
        }

        state.frameId = requestAnimationFrame(scrollStep);
    }

    schedulePause();
}

function duplicateForLoop(listEl) {
    if (listEl.children.length <= SCROLL_MIN_ITEMS) return;

    const items = Array.from(listEl.children);
    for (const item of items) {
        listEl.appendChild(item.cloneNode(true));
    }
}

function drawLists(naughtyListElement, niceListElement) {
    if (!naughtyList || !naughtyListElement || !niceListElement) return;

    let naughtyCount = 1;
    let niceCount = 1;

    naughtyListElement.innerHTML = '';
    niceListElement.innerHTML = '';

    for (const [key, value] of Object.entries(naughtyList)) {
        const item = document.createElement('li');

        if (value === false) {
            item.className = currentNaughtyListColor === 'red' ? 'green' : 'red';
            naughtyListElement.appendChild(item);
            item.innerText = `${naughtyCount}. ${key}`;
            currentNaughtyListColor = item.className;

            naughtyCount++;
        } else {
            item.className = currentNiceListColor === 'red' ? 'green' : 'red';
            niceListElement.appendChild(item);
            item.innerText = `${niceCount}. ${key}`;
            currentNiceListColor = item.className;

            niceCount++;
        }
    }

    duplicateForLoop(naughtyListElement);
    duplicateForLoop(niceListElement);

    startListScrollCycle(naughtyListElement);
    startListScrollCycle(niceListElement);
}

function resetSantasLists() {
    naughtyList = {};

    saveList();
    redrawLists();
}

window.addEventListener('onEventReceived', function (obj) {
    if (!obj.detail.event) {
        return;
    }

    let nice = false;

    const listener = obj.detail.listener.split("-")[0];
    const event = obj.detail.event;
    const selection = randomBetween(1, 4);
    const name = event.name;
    let amount = Number(event.amount);
    let userName;

    // Normalize the sub amount:
    // - a bulkGifted event without a valid amount is malformed; skip it
    // - a gifted event without an amount is assumed to be a single sub
    if (!Number.isFinite(amount)) {
        if (event.bulkGifted) {
            log('Ignoring bulkGifted event with no valid amount:', event);
            return;
        }
        amount = 1;
    }

    if (listener === 'subscriber') {
        if (event.gifted && event.sender) {
            userName = event.sender;
        } else {
            userName = name;
        }

        if (event.tier && event.tier === "prime") {
            //prime subs automatically get added to the nice list
            nice = true;
        } else if (event.bulkGifted || event.gifted) {
            //don't count community gifts because we should have already counted the original gift event
            if (event.isCommunityGift === true || event.playedAsCommunityGift === true) {
                return;
            }

            //user who gifted subs
            //skip the individual gifts
            if (selection === 1) {
                nice = (amount % 2 !== 0);
            } else if (selection === 2) {
                nice = (sumDigits(amount) % 3 === 0);
            } else if (selection === 3) {
                nice = (amount < 10);
            } else {
                nice = !hasRepeatingDigits(amount);
            }
        } else if (event.gifted !== true) {
            //self sub
            if (selection === 1) {
                nice = lengthIsEven(name);
            } else if (selection === 2) {
                nice = startsWithEarlyLetter(name);
            } else if (selection === 3) {
                nice = hasMoreVowelsThanConsonants(name);
            } else {
                nice = nameContainsNumber(name);
            }
        }
    } else if (listener === 'cheer') {
        //bits
        nice = areBitsNice(selection, amount);
        userName = name;
    } else if (listener === 'tip') {
        //cash
        nice = isMoneyNice(selection, amount);
        userName = name;
    } else if (listener === 'message') {
        const data = event.data;

        if (!data) return;

        if (data.displayName && data.displayName.toLowerCase() === 'restreambot') {
            const superChat = parseSuperChat(data.text);

            if (!superChat) return;

            const scAmount = stripSeparators(superChat.amount);
            const type = superChat.kind;
            userName = superChat.user;

            if (type === 'chat') {
                nice = isMoneyNice(selection, scAmount);
            } else if (type === 'sticker') {
                nice = areBitsNice(selection, scAmount);
            }
        } else if (isPrivileged(data) && data.text) {
            //log(`privileged user: ${data.displayName}`);
            const msgText = String(data.text);
            const msgPieces = msgText.split(' ');

            //theoretically the command should be the first entry
            //in the msgPieces array
            //log('split array', msgPieces);
            //log('command array', commands);
            const msgCommand = msgPieces.length > 0 ? msgPieces[0] : '';
            const confirmedCommand = commands.find(command => command.toLowerCase() === msgCommand.toLowerCase());

            if (confirmedCommand) {
                log(`Lists reset by ${data.displayName}.`);
                resetSantasLists();
            }

            return;
        }
    }

    if (!userName) return;

    //if the user isn't in the list they get added
    //if they are already in the list they get updated
    naughtyList[userName.toLowerCase()] = nice;

    saveList();
    redrawLists();
});

window.addEventListener('onWidgetLoad', function (obj) {
    const fieldData = obj.detail.fieldData;
    naughtyListStorageKey = fieldData.naughtyListStorageKey || '';

    if (typeof SE_API === 'undefined' || !SE_API.store) return;

    SE_API.store.get(naughtyListStorageKey).then(stored => {
        if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
            naughtyList = stored;
        }
        redrawLists();
    })
        .catch((error) => {
            log('Failed to read store data', error);
            redrawLists();
        });
});