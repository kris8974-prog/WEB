// Firefox/Playwright can crash resolving getByLabel after axe scans a named
// region. A role-and-name query verifies the same accessible control without
// that traversal. Keep the post-scan interaction regression test enabled.
function textField(page, name) {
  return page.getByRole('textbox', {name, exact:true});
}
module.exports = {textField};
