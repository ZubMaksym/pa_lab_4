// --- RB Tree Implementation (JS) ---
const RED = true;
const BLACK = false;

class RBNode {
    constructor(key = null, data = "", color = BLACK) {
        this.key = key;
        this.data = data;
        this.color = color;
        this.left = null;
        this.right = null;
        this.parent = null;
    }
}

class RBTree {
    constructor() {
        this.NIL = new RBNode(null, "", BLACK);
        this.NIL.left = this.NIL.right = this.NIL.parent = this.NIL;
        this.root = this.NIL;
        this.lastComparisons = 0;
    }

    leftRotate(x) {
        const y = x.right;
        x.right = y.left;
        if (y.left !== this.NIL) y.left.parent = x;
        y.parent = x.parent;
        if (x.parent === this.NIL) this.root = y;
        else if (x === x.parent.left) x.parent.left = y;
        else x.parent.right = y;
        y.left = x;
        x.parent = y;
    }

    rightRotate(y) {
        const x = y.left;
        y.left = x.right;
        if (x.right !== this.NIL) x.right.parent = y;
        x.parent = y.parent;
        if (y.parent === this.NIL) this.root = x;
        else if (y === y.parent.right) y.parent.right = x;
        else y.parent.left = x;
        x.right = y;
        y.parent = x;
    }

    insert(key, data) {
        let z = new RBNode(key, data, RED);
        z.left = z.right = this.NIL;
        let y = this.NIL;
        let x = this.root;
        let comparisons = 0;
        while (x !== this.NIL) {
            y = x;
            comparisons++;
            if (z.key === x.key) {
                this.lastComparisons = comparisons;
                return { ok: false, reason: 'duplicate', comparisons };
            }
            if (z.key < x.key) x = x.left;
            else x = x.right;
        }
        z.parent = y;
        if (y === this.NIL) this.root = z;
        else if (z.key < y.key) y.left = z;
        else y.right = z;
        this.insertFixup(z);
        this.lastComparisons = comparisons;
        return { ok: true, comparisons };
    }

    insertFixup(z) {
        while (z.parent.color === RED) {
            if (z.parent === z.parent.parent.left) {
                let y = z.parent.parent.right;
                if (y.color === RED) {
                    z.parent.color = BLACK;
                    y.color = BLACK;
                    z.parent.parent.color = RED;
                    z = z.parent.parent;
                } else {
                    if (z === z.parent.right) {
                        z = z.parent;
                        this.leftRotate(z);
                    }
                    z.parent.color = BLACK;
                    z.parent.parent.color = RED;
                    this.rightRotate(z.parent.parent);
                }
            } else {
                let y = z.parent.parent.left;
                if (y.color === RED) {
                    z.parent.color = BLACK;
                    y.color = BLACK;
                    z.parent.parent.color = RED;
                    z = z.parent.parent;
                } else {
                    if (z === z.parent.left) {
                        z = z.parent;
                        this.rightRotate(z);
                    }
                    z.parent.color = BLACK;
                    z.parent.parent.color = RED;
                    this.leftRotate(z.parent.parent);
                }
            }
        }
        this.root.color = BLACK;
    }

    transplant(u, v) {
        if (u.parent === this.NIL) this.root = v;
        else if (u === u.parent.left) u.parent.left = v;
        else u.parent.right = v;
        v.parent = u.parent;
    }

    minimum(x) {
        while (x.left !== this.NIL) x = x.left;
        return x;
    }

    delete(key) {
        let z = this.root;
        let comparisons = 0;
        while (z !== this.NIL) {
            comparisons++;
            if (key === z.key) break;
            else if (key < z.key) z = z.left;
            else z = z.right;
        }
        if (z === this.NIL) {
            this.lastComparisons = comparisons;
            return { ok: false, reason: 'not found', comparisons };
        }
        let y = z;
        let yOriginalColor = y.color;
        let x;
        if (z.left === this.NIL) {
            x = z.right;
            this.transplant(z, z.right);
        } else if (z.right === this.NIL) {
            x = z.left;
            this.transplant(z, z.left);
        } else {
            y = this.minimum(z.right);
            yOriginalColor = y.color;
            x = y.right;
            if (y.parent === z) x.parent = y;
            else {
                this.transplant(y, y.right);
                y.right = z.right;
                y.right.parent = y;
            }
            this.transplant(z, y);
            y.left = z.left;
            y.left.parent = y;
            y.color = z.color;
        }
        if (yOriginalColor === BLACK) this.deleteFixup(x);
        this.lastComparisons = comparisons;
        return { ok: true, comparisons };
    }

    deleteFixup(x) {
        while (x !== this.root && x.color === BLACK) {
            if (x === x.parent.left) {
                let w = x.parent.right;
                if (w.color === RED) {
                    w.color = BLACK;
                    x.parent.color = RED;
                    this.leftRotate(x.parent);
                    w = x.parent.right;
                }
                if (w.left.color === BLACK && w.right.color === BLACK) {
                    w.color = RED;
                    x = x.parent;
                } else {
                    if (w.right.color === BLACK) {
                        w.left.color = BLACK;
                        w.color = RED;
                        this.rightRotate(w);
                        w = x.parent.right;
                    }
                    w.color = x.parent.color;
                    x.parent.color = BLACK;
                    w.right.color = BLACK;
                    this.leftRotate(x.parent);
                    x = this.root;
                }
            } else {
                let w = x.parent.left;
                if (w.color === RED) {
                    w.color = BLACK;
                    x.parent.color = RED;
                    this.rightRotate(x.parent);
                    w = x.parent.left;
                }
                if (w.right.color === BLACK && w.left.color === BLACK) {
                    w.color = RED;
                    x = x.parent;
                } else {
                    if (w.left.color === BLACK) {
                        w.right.color = BLACK;
                        w.color = RED;
                        this.leftRotate(w);
                        w = x.parent.left;
                    }
                    w.color = x.parent.color;
                    x.parent.color = BLACK;
                    w.left.color = BLACK;
                    this.rightRotate(x.parent);
                    x = this.root;
                }
            }
        }
        x.color = BLACK;
    }

    search(key) {
        let node = this.root;
        let comparisons = 0;
        while (node !== this.NIL) {
            comparisons++;
            if (key === node.key) {
                this.lastComparisons = comparisons;
                return { node, comparisons };
            }
            if (key < node.key) node = node.left;
            else node = node.right;
        }
        this.lastComparisons = comparisons;
        return { node: null, comparisons };
    }

    inorderArray() {
        const res = [];
        const NIL = this.NIL;
        function dfs(n) {
            if (!n || n === NIL) return;
            dfs(n.left);
            res.push({ key: n.key, data: n.data, color: n.color ? 'RED' : 'BLACK' });
            dfs(n.right);
        }
        dfs(this.root);
        return res;
    }

    toArray() { return this.inorderArray(); }

    loadFromArray(arr) {
        this.root = this.NIL;
        for (let i = 0; i < arr.length; i++) {
            this.insert(arr[i].key, arr[i].data);
        }
    }

    clear() {
        this.root = this.NIL;
    }

    size() {
        return this.inorderArray().length;
    }
}

const tree = new RBTree();

const keyInput = document.getElementById('keyInput');
const dataInput = document.getElementById('dataInput');
const btnInsert = document.getElementById('btnInsert');
const btnEdit = document.getElementById('btnEdit');
const btnDelete = document.getElementById('btnDelete');
const btnSearch = document.getElementById('btnSearch');
const searchKey = document.getElementById('searchKey');

const btnFill100 = document.getElementById('btnFill100');
const btnFill500 = document.getElementById('btnFill500');
const btnFill10000 = document.getElementById('btnFill10000');
const btnClear = document.getElementById('btnClear');

const btnBench25 = document.getElementById('btnBench25');
const btnBench20 = document.getElementById('btnBench20');
const benchResult = document.getElementById('benchResult');

const btnSave = document.getElementById('btnSave');
const btnExport = document.getElementById('btnExport');
const btnImport = document.getElementById('btnImport');

const recordsBody = document.getElementById('recordsBody');
const countSpan = document.getElementById('countSpan');
const dbSize = document.getElementById('dbSize');
const lastComp = document.getElementById('lastComp');
const logDiv = document.getElementById('log');

function addLog(s) {
    const time = new Date().toLocaleTimeString();
    const line = `[${time}] ${s}`;
    const el = document.createElement('div');
    el.textContent = line;
    logDiv.prepend(el);
    while (logDiv.children.length > 500) logDiv.removeChild(logDiv.lastChild);
}

function refreshUI() {
    const arr = tree.toArray();
    recordsBody.innerHTML = '';
    for (let i = 0; i < arr.length; i++) {
        const r = arr[i];
        const tr = document.createElement('tr');
        const td1 = document.createElement('td'); td1.textContent = r.key;
        const td2 = document.createElement('td'); td2.textContent = r.data;
        const td3 = document.createElement('td'); td3.textContent = r.color;
        tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3);
        recordsBody.appendChild(tr);
    }
    countSpan.textContent = arr.length;
    dbSize.textContent = `n = ${arr.length}`;
    lastComp.textContent = `Останні порівнянь: ${tree.lastComparisons || 0}`;
}

function persist() {
    const arr = tree.toArray();
    localStorage.setItem('rbtree_db', JSON.stringify(arr));
    addLog(`Збережено ${arr.length} записів у localStorage.`);
    refreshUI();
}

function loadFromStorage() {
    const raw = localStorage.getItem('rbtree_db');
    if (!raw) return;
    try {
        const arr = JSON.parse(raw);
        tree.clear();
        tree.loadFromArray(arr);
        addLog(`Завантажено ${arr.length} записів з localStorage.`);
        refreshUI();
    } catch (e) {
        addLog(`Помилка завантаження з localStorage: ${e}`);
    }
}

btnInsert.addEventListener('click', () => {
    const k = Number(keyInput.value);
    const d = String(dataInput.value).slice(0, 64);
    if (!Number.isFinite(k)) { addLog('Insert: ключ некоректний'); return; }
    const res = tree.insert(k, d);
    if (res.ok) addLog(`Insert: ключ=${k} (${res.comparisons} порівнянь)`);
    else addLog(`Insert failed key=${k}: ${res.reason} (${res.comparisons} порівнянь)`);
    persist();
});

btnEdit.addEventListener('click', () => {
    const k = Number(keyInput.value);
    const d = String(dataInput.value).slice(0, 64);
    if (!Number.isFinite(k)) { addLog('Edit: ключ некоректний'); return; }
    const s = tree.search(k);
    if (s.node) {
        s.node.data = d;
        addLog(`Edit: ключ=${k} оновлено (${s.comparisons} порівнянь)`);
        persist();
    } else {
        addLog(`Edit failed: ключ=${k} не знайдено (${s.comparisons} порівнянь)`);
    }
});

btnDelete.addEventListener('click', () => {
    const k = Number(keyInput.value);
    if (!Number.isFinite(k)) { addLog('Delete: ключ некоректний'); return; }
    const res = tree.delete(k);
    if (res.ok) addLog(`Delete: ключ=${k} видалено (${res.comparisons} порівнянь)`);
    else addLog(`Delete failed key=${k}: ${res.reason} (${res.comparisons} порівнянь)`);
    persist();
});

btnSearch.addEventListener('click', () => {
    const k = Number(searchKey.value);
    if (!Number.isFinite(k)) { addLog('Search: ключ некоректний'); return; }
    const res = tree.search(k);
    if (res.node) addLog(`Search: знайдено key=${k}, data='${res.node.data}' (${res.comparisons} порівнянь)`);
    else addLog(`Search: ключ=${k} не знайдено (${res.comparisons} порівнянь)`);
    lastComp.textContent = `Останні порівнянь: ${res.comparisons}`;
});

function fillRandom(n) {
    const exist = new Set(tree.toArray().map(x => x.key));
    let added = 0;
    let attempts = 0;
    while (added < n && attempts < n * 50) {
        const k = Math.floor(Math.random() * n * 20) + 1;
        if (!exist.has(k)) {
            tree.insert(k, `record_${k}`);
            exist.add(k);
            added++;
        }
        attempts++;
    }
    addLog(`Додано ${added} випадкових записів (запитано ${n}).`);
    persist();
}

btnFill100.addEventListener('click', () => fillRandom(100));
btnFill500.addEventListener('click', () => fillRandom(500));

btnFill10000.addEventListener('click', () => {
    if (!confirm('Заповнити 10000 унікальних записів? Це може зайняти кілька секунд. Продовжити?')) return;
    tree.clear();
    const arr = Array.from({ length: 10000 }, (_, i) => i + 1);
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    for (let i = 0; i < arr.length; i++) {
        tree.insert(arr[i], `record_${arr[i]}`);
    }
    addLog(`Заповнено 10000 унікальних записів (ключі 1..10000).`);
    persist();
});

btnClear.addEventListener('click', () => {
    if (!confirm('Дійсно очистити базу?')) return;
    tree.clear();
    localStorage.removeItem('rbtree_db');
    addLog('База очищена.');
    refreshUI();
});

function benchmarkSearches(runs = 25) {
    const arr = tree.toArray();
    if (arr.length === 0) { addLog('Benchmark: дерево порожнє'); benchResult.textContent = '---'; return; }
    let total = 0;
    for (let i = 0; i < runs; i++) {
        const pick = arr[Math.floor(Math.random() * arr.length)];
        const res = tree.search(pick.key);
        total += res.comparisons;
    }
    const avg = total / runs;
    benchResult.textContent = `avg ${avg.toFixed(3)} (n=${arr.length})`;
    addLog(`Benchmark: ${runs} пошуків, середньо = ${avg.toFixed(3)} порівнянь (n=${arr.length})`);
}

btnBench25.addEventListener('click', () => benchmarkSearches(25));
btnBench20.addEventListener('click', () => benchmarkSearches(20));
btnSave.addEventListener('click', () => persist());

btnExport.addEventListener('click', () => {
    const arr = tree.toArray();
    const json = JSON.stringify(arr);
    navigator.clipboard.writeText(json).then(() => addLog('Експорт JSON скопійовано в буфер обміну.'));
});

btnImport.addEventListener('click', async () => {
    const p = prompt('Вставте JSON масиву {key,data,color} для імпорту:');
    if (!p) return;
    try {
        const arr = JSON.parse(p);
        if (!Array.isArray(arr)) throw new Error('Не масив');
        tree.clear();
        for (let i = 0; i < arr.length; i++) {
            const it = arr[i];
            if (!('key' in it) || !('data' in it)) continue;
            tree.insert(Number(it.key), String(it.data));
        }
        addLog(`Імпортовано ${tree.size()} записів з JSON.`);
        persist();
    } catch (e) {
        addLog('Помилка імпорту JSON: ' + e);
    }
});

loadFromStorage();
refreshUI();
addLog('Ініціалізація завершена.');