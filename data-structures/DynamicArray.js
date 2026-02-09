class DynamicArray {
  #arr;
  #size;
  #capacity;
  #GROWTH = 2;

  constructor(cap = 0, fill = 0) {
    if (cap < 0) throw new Error('cap must be >= 0');
    if (!Number.isInteger(cap)) throw new Error('cap must be an integer');
    if (!Number.isInteger(fill)) throw new Error('fill must be an integer');

    this.#arr = new Int32Array(cap);
    this.#capacity = cap;
    this.#size = cap;
    if (cap > 0) this.#arr.fill(fill);
  }

  /* ===== Capacity ===== */
  size() {
    return this.#size;
  }

  capacity() {
    return this.#capacity;
  }

  empty() {
    return this.#size === 0;
  }

  reserve(n) {
    if (n > this.#capacity) this.#resize(n);
  }

  shrinkToFit() {
    this.#resize(this.#size);
  }

  clear() {
    this.#size = 0;
  }

  /* ===== Element access ===== */
  at(i) {
    if (i < 0 || i >= this.#size) throw new Error('out of range');
    return this.#arr[i];
  }

  set(i, value) {
    if (i < 0 || i >= this.#size) throw new Error('out of range');
    if (!Number.isInteger(value)) throw new Error('value must be integer');
    this.#arr[i] = value;
  }

  front() {
    if (this.empty()) throw new Error('array is empty');
    return this.#arr[0];
  }

  back() {
    if (this.empty()) throw new Error('array is empty');
    return this.#arr[this.#size - 1];
  }

  toArray() {
    return Array.from(this.#arr.subarray(0, this.#size));
  }

  /* ===== Modifiers ===== */
  #resize(n) {
    const tmp = new Int32Array(n);
    const len = Math.min(this.#size, n);
    for (let i = 0; i < len; i++) tmp[i] = this.#arr[i];
    this.#arr = tmp;
    this.#capacity = n;
    if (n < this.#size) this.#size = n;
  }

  push_back(value) {
    if (!Number.isInteger(value)) throw new Error('value must be integer');
    if (this.#size === this.#capacity) {
      const newCap = this.#capacity === 0 ? 1 : this.#capacity * this.#GROWTH;
      this.#resize(newCap);
    }
    this.#arr[this.#size++] = value;
  }

  pop_back() {
    if (this.empty()) throw new Error('array is empty');
    return this.#arr[--this.#size];
  }

  insert(pos, value) {
    if (pos < 0 || pos > this.#size) throw new Error('out of range');
    if (!Number.isInteger(value)) throw new Error('value must be integer');

    if (this.#size === this.#capacity) {
      const newCap = this.#capacity === 0 ? 1 : this.#capacity * this.#GROWTH;
      this.#resize(newCap);
    }

    for (let i = this.#size; i > pos; i--) this.#arr[i] = this.#arr[i - 1];
    this.#arr[pos] = value;
    this.#size++;
  }

  erase(pos) {
    if (pos < 0 || pos >= this.#size) throw new Error('out of range');
    for (let i = pos; i < this.#size - 1; i++) this.#arr[i] = this.#arr[i + 1];
    this.#size--;
  }

  swap(i, j) {
    if (i < 0 || i >= this.#size || j < 0 || j >= this.#size)
      throw new Error('out of range');
    [this.#arr[i], this.#arr[j]] = [this.#arr[j], this.#arr[i]];
  }

  /* ===== Iteration ===== */
  [Symbol.iterator]() {
    let i = 0;
    return {
      next: () =>
        i < this.#size ? { value: this.#arr[i++], done: false } : { value: undefined, done: true },
    };
  }

  values() {
    return this[Symbol.iterator]();
  }

  *keys() {
    for (let i = 0; i < this.#size; i++) yield i;
  }

  *entries() {
    for (let i = 0; i < this.#size; i++) yield [i, this.#arr[i]];
  }

  /* ===== High Order ===== */
  forEach(fn) {
    for (let i = 0; i < this.#size; i++) fn(this.#arr[i], i, this);
  }

  map(fn) {
    const result = new DynamicArray(this.#size);
    for (let i = 0; i < this.#size; i++) result.#arr[i] = fn(this.#arr[i], i, this);
    return result;
  }

  filter(fn) {
    const result = new DynamicArray();
    for (let i = 0; i < this.#size; i++) {
      if (fn(this.#arr[i], i, this)) result.push_back(this.#arr[i]);
    }
    return result;
  }

  reduce(fn, initial) {
    if (this.empty() && initial === undefined) throw new Error('empty array with no initial value');
    let acc, start;
    if (initial !== undefined) {
      acc = initial;
      start = 0;
    } else {
      acc = this.#arr[0];
      start = 1;
    }
    for (let i = start; i < this.#size; i++) acc = fn(acc, this.#arr[i], i, this);
    return acc;
  }

  some(fn) {
    for (let i = 0; i < this.#size; i++) if (fn(this.#arr[i], i, this)) return true;
    return false;
  }

  every(fn) {
    for (let i = 0; i < this.#size; i++) if (!fn(this.#arr[i], i, this)) return false;
    return true;
  }

  find(fn) {
    for (let i = 0; i < this.#size; i++) if (fn(this.#arr[i], i, this)) return this.#arr[i];
    return undefined;
  }

  findIndex(fn) {
    for (let i = 0; i < this.#size; i++) if (fn(this.#arr[i], i, this)) return i;
    return -1;
  }

  includes(value) {
    for (let i = 0; i < this.#size; i++) if (this.#arr[i] === value) return true;
    return false;
  }

  /* ===== Extensions ===== */
  reverse() {
    let i = 0,
      j = this.#size - 1;
    while (i < j) this.swap(i++, j--);
  }

  sort(compareFn) {
    compareFn = compareFn || ((a, b) => a - b);
    const arr = this.#arr;

    function quickSort(low, high) {
      if (low >= high) return;
      let pivot = arr[high];
      let i = low;
      for (let j = low; j < high; j++) {
        if (compareFn(arr[j], pivot) <= 0) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          i++;
        }
      }
      [arr[i], arr[high]] = [arr[high], arr[i]];
      quickSort(low, i - 1);
      quickSort(i + 1, high);
    }

    quickSort(0, this.#size - 1);
  }

  clone() {
    const copy = new DynamicArray();
    copy.#arr = new Int32Array(this.#arr);
    copy.#size = this.#size;
    copy.#capacity = this.#capacity;
    return copy;
  }

  equals(other) {
    if (!(other instanceof DynamicArray)) return false;
    if (this.#size !== other.#size) return false;
    for (let i = 0; i < this.#size; i++) if (this.#arr[i] !== other.#arr[i]) return false;
    return true;
  }
}

// ===== Usage Example =====
const da = new DynamicArray();
da.push_back(64);
da.push_back(10);
da.push_back(4);
da.push_back(3);
da.push_back(1);

da.sort();
console.log(da.toArray());
