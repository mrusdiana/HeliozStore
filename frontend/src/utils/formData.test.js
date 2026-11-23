import assert from 'node:assert'
import { toFormData } from './formData.js'

const fd = toFormData({ name: 'X', is_active: false, original_price: null, account_fields: [{ key: 'user_id', min: 5 }] })
assert.equal(fd.get('name'), 'X')
assert.equal(fd.get('is_active'), '0')
assert.equal(fd.get('original_price'), '')
assert.equal(fd.get('account_fields[0][key]'), 'user_id')
assert.equal(fd.get('account_fields[0][min]'), '5')
console.log('formData ok')
