function setUrl(url, repltext) {
    repltext = repltext || 'username';
    var index = url.indexOf('%');
    url = url.replace('%', repltext);

    var profile_url = document.getElementById('me');
    profile_url.value = url;
    profile_url.focus();
    if (index >= 0) {
        profile_url.setSelectionRange(index, index + repltext.length);
    }

    var label = document.getElementById('uri-type');
    label.disabled = true;
    label.className = "";
    label.innerHTML = "Go!";
}

var pending = null;
async function testUri() {
    var uri = document.getElementById('me').value;
    var label = document.getElementById('uri-type');

    label.className = "";
    label.innerHTML = "Go!";
    if (!uri) {
        label.disabled = true;
        return;
    }

    var scriptEl = document.getElementById('authl-login-script');
    var testUrl = scriptEl ? scriptEl.getAttribute('data-test-url') : '';
    if (testUrl) {
        if (pending !== null) {
            // We have a pending delay; cancel it
            pending(false);
        }

        label.disabled = false;

        var delay = await new Promise(resolve => {
            pending = resolve;
            setTimeout(() => resolve(true), 250);
        });

        label.className = "pending";
        label.innerHTML = "Checking…";

        if (!delay) {
            return;
        }

        try {
            var response = await fetch(testUrl + "?url=" + encodeURIComponent(uri));
            if (response.status !== 200) {
                label.className = "maybe";
                label.innerHTML = "Couldn't check login type: " + response.status;
                return;
            }

            var data = await response.json();
            console.debug("tester response", data);
            if (data) {
                label.className = "resolved";
                label.innerHTML = data.name;
            } else {
                label.className = "error";
                label.innerHTML = "Unknown login method";
            }
        } catch (error) {
            console.log(error);
            label.className = "maybe";
            label.innerHTML = "Couldn't check login type";
        }
    } else {
        label.className = "";
        label.innerHTML = "Go!";
    }
}

window.addEventListener('DOMContentLoaded', () => {
    testUri();
    document.getElementById('me').addEventListener('input', testUri);
    [].forEach.call(document.getElementsByClassName("$handler"),
        link => link.addEventListener('click', e => {
            setUrl(link.getAttribute('data-url').substring(6).replaceAll(':#:', '/'),
                   link.getAttribute('data-example'));
            e.preventDefault();
        }));
});
