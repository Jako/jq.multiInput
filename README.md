# jq.mulitInput

Transform a textarea input to a multi element input that allows to add and remove 'records' by plus and minus buttons. 

The full result will be posted in a JSON encoded array in the transformed textarea. This textarea is hidden and updated every time, the fields are changed in the browser. This JSON has to be decoded on server side.

## Properties

The plugin properties can be found in the uncompressed source: https://github.com/Jako/jq.multiInput/blob/master/src/js/jq.multiinput.js

## Methods

### clear

Removes all elements but the first one, empties its inputs and updates the textarea. The `onElementRemove` callback is called for each removed element.

```js
$('#participants').multiInput('clear');
```

For example with a button:

```html
<button type="button" id="clear-participants">Clear all</button>
<script>
    $('#clear-participants').on('click', function () {
        $('#participants').multiInput('clear');
    });
</script>
```

## Demo

A demo could be found on https://jako.github.io/jq.multiInput/
